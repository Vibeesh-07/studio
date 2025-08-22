import Image from 'next/image';
import Link from 'next/link';
import { Home, LandPlot, MapPin } from 'lucide-react';
import type { Property } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CountdownTimer } from './countdown-timer';

interface PropertyCardProps {
  property: Property;
}

const propertyTypeIcons = {
  villa: <Home className="h-4 w-4" />,
  plot: <LandPlot className="h-4 w-4" />,
};

export function PropertyCard({ property }: PropertyCardProps) {
  const endDate = property.endDate?.toDate();
  const hasImages = property.images && property.images.length > 0;
  
  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <Link href={`/property/${property.id}`} className="relative block aspect-video">
           {hasImages ? (
            <Image
              src={property.images![0].url}
              alt={property.title}
              fill
              className="object-cover"
              data-ai-hint={property.images![0].hint}
            />
          ) : (
             <div className="flex h-full w-full items-center justify-center bg-muted">
              <Home className="h-16 w-16 text-muted-foreground" />
            </div>
          )}

          {endDate && (
            <div className="absolute right-3 top-3">
              <CountdownTimer endDate={endDate} />
            </div>
          )}
        </Link>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <CardTitle className="mb-2 text-xl">
          <Link href={`/property/${property.id}`} className="hover:text-primary transition-colors">
            {property.title}
          </Link>
        </CardTitle>
        <CardDescription className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0" />
          <span>{property.address}</span>
        </CardDescription>
        <div className="mt-4 flex items-center justify-between">
          <Badge variant="outline" className="capitalize">
            {propertyTypeIcons[property.type]}
            <span className="ml-2">{property.type}</span>
          </Badge>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Current Bid</p>
            <p className="text-xl font-bold text-primary">
              ${property.currentBid.toLocaleString()}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href={`/property/${property.id}`}>Place Bid</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
