'use client'

import { notFound } from 'next/navigation';
import { properties as allProperties, bids as allBids, type Bid } from '@/lib/mock-data';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { MapPin, Home, LandPlot, Users, Bath, Ruler, Trees, DollarSign, Gavel } from 'lucide-react';
import { CountdownTimer } from '@/components/countdown-timer';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const propertyTypeIcons = {
  villa: <Home className="h-5 w-5" />,
  plot: <LandPlot className="h-5 w-5" />,
};

export default function PropertyPage({ params }: { params: { id: string } }) {
  const property = allProperties.find(p => p.id === params.id);
  const { toast } = useToast();
  
  const [currentBid, setCurrentBid] = useState(property?.currentBid || 0);
  const [bidHistory, setBidHistory] = useState<Bid[]>(allBids.slice(0, 3));
  const [newBid, setNewBid] = useState('');
  
  useEffect(() => {
    // Simulate other users bidding
    const interval = setInterval(() => {
      if (new Date(property?.endDate || 0) > new Date()) {
        const bidIncrease = Math.floor(Math.random() * 5000) + 1000;
        setCurrentBid(prev => prev + bidIncrease);
        setBidHistory(prev => [{
            id: `b${Math.random()}`,
            amount: currentBid + bidIncrease,
            bidder: "Random User",
            timestamp: new Date()
        }, ...prev].slice(0, 5));
      }
    }, 15000); // New bid every 15 seconds

    return () => clearInterval(interval);
  }, [property?.endDate, currentBid]);

  if (!property) {
    notFound();
  }

  const handlePlaceBid = () => {
    const bidAmount = parseFloat(newBid);
    if (isNaN(bidAmount) || bidAmount <= currentBid) {
        toast({
            variant: "destructive",
            title: "Invalid Bid",
            description: `Your bid must be higher than the current bid of $${currentBid.toLocaleString()}.`,
        });
        return;
    }
    setCurrentBid(bidAmount);
    setBidHistory(prev => [{
        id: `b_user_${Math.random()}`,
        amount: bidAmount,
        bidder: "You",
        timestamp: new Date()
    }, ...prev].slice(0, 5));
    setNewBid('');
    toast({
        title: "Bid Placed!",
        description: `You are now the highest bidder with $${bidAmount.toLocaleString()}.`,
    });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/40">
        <div className="container py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-0">
                  <Carousel className="w-full">
                    <CarouselContent>
                      {property.images.map((src, index) => (
                        <CarouselItem key={index}>
                          <div className="relative aspect-video">
                            <Image src={src} alt={`${property.title} - image ${index + 1}`} fill className="object-cover rounded-t-lg" data-ai-hint={property.imageHints[index]}/>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </Carousel>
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
              <Card className="sticky top-24">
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
                        <CountdownTimer endDate={property.endDate} />
                    </div>
                    <div className="rounded-lg bg-muted p-4 text-center">
                        <p className="text-sm text-muted-foreground">Current Bid</p>
                        <p className="text-4xl font-bold text-primary transition-all">${currentBid.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                        <Input type="number" placeholder={`> $${currentBid.toLocaleString()}`} className="flex-1" value={newBid} onChange={(e) => setNewBid(e.target.value)} />
                        <Button className="w-full flex-1 bg-accent hover:bg-accent/90" onClick={handlePlaceBid}><Gavel className="mr-2 h-4 w-4" />Place Bid</Button>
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
                              {bidHistory.map((bid, i) => (
                                  <TableRow key={bid.id} className={i === 0 ? 'bg-primary/10' : ''}>
                                      <TableCell className="font-medium">{bid.bidder}</TableCell>
                                      <TableCell className="text-right font-medium">${bid.amount.toLocaleString()}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
