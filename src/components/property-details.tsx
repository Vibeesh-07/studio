'use client';

import { notFound, useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { MapPin, Home, LandPlot, Users, Bath, Ruler, Trees, Gavel, Loader2 } from 'lucide-react';
import { CountdownTimer } from '@/components/countdown-timer';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useDocument, useCollection } from 'react-firebase-hooks/firestore';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, writeBatch, Timestamp } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import type { Property, Bid } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const propertyTypeIcons = {
  villa: <Home className="h-5 w-5" />,
  plot: <LandPlot className="h-5 w-5" />,
};

export function PropertyDetails({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [user, userLoading] = useAuthState(auth);
  
  const [propertyDoc, propertyLoading, propertyError] = useDocument(doc(db, 'properties', propertyId));
  const property: Property | null = propertyDoc?.exists() ? { id: propertyDoc.id, ...propertyDoc.data() } as Property : null;

  const bidsQuery = query(collection(db, 'properties', propertyId, 'bids'), orderBy('timestamp', 'desc'));
  const [bidsCollection, bidsLoading] = useCollection(bidsQuery);
  const bids = bidsCollection?.docs.map(d => ({id: d.id, ...d.data()})) as Bid[] || [];
  
  const [newBid, setNewBid] = useState('');
  const [isPlacingBid, setIsPlacingBid] = useState(false);

  const currentBid = bids?.[0]?.amount || property?.currentBid || 0;
  
  useEffect(() => {
    if (!propertyLoading && !propertyDoc?.exists()) {
      notFound();
    }
  }, [propertyLoading, propertyDoc]);

  const handlePlaceBid = async () => {
    if (!user) {
        toast({ variant: "destructive", title: "Not Authenticated", description: `You must be logged in to place a bid.` });
        return;
    }
    
    if (!property) {
      toast({ variant: "destructive", title: "Property not found", description: "Cannot place a bid on a non-existent property."});
      return;
    }

    const bidAmount = parseFloat(newBid);
    if (isNaN(bidAmount) || bidAmount <= currentBid) {
        toast({
            variant: "destructive",
            title: "Invalid Bid",
            description: `Your bid must be higher than the current bid of $${currentBid.toLocaleString()}.`,
        });
        return;
    }

    setIsPlacingBid(true);
    try {
        const batch = writeBatch(db);
        
        // Add new bid to subcollection
        const newBidRef = doc(collection(db, 'properties', propertyId, 'bids'));
        batch.set(newBidRef, {
            amount: bidAmount,
            bidder: user.uid,
            timestamp: serverTimestamp(),
            propertySeller: property.seller,
        });
        
        // Update currentBid on property document
        const propertyRef = doc(db, 'properties', propertyId);
        batch.update(propertyRef, { currentBid: bidAmount });
        
        await batch.commit();

        setNewBid('');
        toast({
            title: "Bid Placed!",
            description: `You are now the highest bidder with $${bidAmount.toLocaleString()}.`,
        });
    } catch (error) {
        console.error("Error placing bid:", error);
        toast({ variant: "destructive", title: "Bid Failed", description: "Something went wrong. Please try again." });
    } finally {
        setIsPlacingBid(false);
    }
  }
  
  const endDate = property?.endDate?.toDate();
  const hasImages = property && property.images && property.images.length > 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/40">
        <div className="container py-12">
          {propertyLoading ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                <Skeleton className="h-[450px] w-full rounded-lg" />
                <Skeleton className="h-[200px] w-full rounded-lg" />
              </div>
              <div className="lg:col-span-1 space-y-8">
                <Skeleton className="h-[600px] w-full rounded-lg" />
              </div>
            </div>
          ) : property && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-0">
                    {hasImages ? (
                        <Carousel className="w-full">
                            <CarouselContent>
                            {property.images!.map((img, index) => (
                                <CarouselItem key={index}>
                                <div className="relative aspect-video">
                                    <Image src={img.url} alt={`${property.title} - image ${index + 1}`} fill className="object-cover rounded-t-lg" data-ai-hint={img.hint}/>
                                </div>
                                </CarouselItem>
                            ))}
                            </CarouselContent>
                            <CarouselPrevious className="left-4" />
                            <CarouselNext className="right-4" />
                        </Carousel>
                    ) : (
                        <div className="relative aspect-video flex items-center justify-center bg-muted rounded-t-lg">
                             <Image src="https://placehold.co/800x400.png" data-ai-hint="property placeholder" alt="Placeholder" fill className="object-cover rounded-t-lg" />
                        </div>
                    )}
                </CardContent>
              </Card>

              <Card className="mt-8">
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{property.description}</p>
                </CardContent>
              </Card>

              <Card className="mt-8">
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative aspect-video w-full">
                     <Image src="https://placehold.co/800x400.png" data-ai-hint="map location" alt="Map" fill className="rounded-lg object-cover" />
                  </div>
                </CardContent>
              </Card>

            </div>
            <div className="lg:col-span-1">
              <Card className="sticky top-24 z-10">
                <CardHeader>
                  <CardTitle className="text-2xl">{property.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 pt-1">
                    <MapPin className="h-4 w-4" />
                    <span>{property.address}</span>
                  </CardDescription>
                  <Badge variant="outline" className="mt-2 inline-flex gap-2 capitalize">
                    {propertyTypeIcons[property.type]}
                    {property.type}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {property.specs.bedrooms && <div className="flex items-center gap-2"><Users className="text-muted-foreground" /><span>{property.specs.bedrooms} Beds</span></div>}
                    {property.specs.bathrooms && <div className="flex items-center gap-2"><Bath className="text-muted-foreground" /><span>{property.specs.bathrooms} Baths</span></div>}
                    {property.specs.area && <div className="flex items-center gap-2"><Ruler className="text-muted-foreground" /><span>{property.specs.area} sqft</span></div>}
                    {property.specs.lotSize && <div className="flex items-center gap-2"><Trees className="text-muted-foreground" /><span>{property.specs.lotSize} acres</span></div>}
                  </div>
                  <Separator className="my-6" />
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Auction Ends In</span>
                        {endDate && <CountdownTimer endDate={endDate} />}
                    </div>
                    <div className="rounded-lg bg-muted p-4 text-center">
                        <p className="text-sm text-muted-foreground">Current Bid</p>
                        <p className="text-4xl font-bold text-primary transition-all">${currentBid.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                        <Input type="number" placeholder={`> $${currentBid.toLocaleString()}`} className="flex-1" value={newBid} onChange={(e) => setNewBid(e.target.value)} disabled={isPlacingBid} />
                        <Button className="w-full flex-1 bg-accent hover:bg-accent/90" onClick={handlePlaceBid} disabled={isPlacingBid || userLoading}>
                          {isPlacingBid && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          <Gavel className="mr-2 h-4 w-4" /> Place Bid
                        </Button>
                    </div>
                     <p className="text-xs text-muted-foreground text-center">Starting bid was ${property.startingBid.toLocaleString()}.</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="mt-8">
                  <CardHeader>
                      <CardTitle>Bid History</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Bidder</TableHead>
                                  <TableHead className="text-right">Amount</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {bidsLoading ? (
                                  Array.from({length: 3}).map((_, i) => (
                                    <TableRow key={i}>
                                      <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                      <TableCell><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                  ))
                              ) : bids.map((bid, i) => (
                                  <TableRow key={bid.id} className={i === 0 ? 'bg-primary/10' : ''}>
                                      <TableCell className="font-medium">{bid.bidder === user?.uid ? 'You' : `User...${bid.bidder.slice(-4)}`}</TableCell>
                                      <TableCell className="text-right font-medium">${bid.amount.toLocaleString()}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
            </div>
          </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
