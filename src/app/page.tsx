'use client';

import { useState, useMemo } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PropertyCard } from '@/components/property-card';
import { properties as allProperties } from '@/lib/mock-data';
import type { Property } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';

export default function Home() {
  const [properties, setProperties] = useState<Property[]>(allProperties);
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredProperties = useMemo(() => {
    return allProperties.filter(property => {
      const locationMatch = property.address.toLowerCase().includes(locationFilter.toLowerCase());
      const typeMatch = typeFilter === 'all' || property.type === typeFilter;
      return locationMatch && typeMatch;
    });
  }, [locationFilter, typeFilter]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="container py-12">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">Find Your Next Property</h1>
            <p className="mt-4 text-lg text-muted-foreground">The premier marketplace for real estate auctions.</p>
          </div>

          <div className="mb-8 flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
            <Input
              placeholder="Search by location..."
              className="flex-grow"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="villa">Villa</SelectItem>
                <SelectItem value="plot">Plot</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="w-full sm:w-auto">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>

          {filteredProperties.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center">
                <h3 className="text-2xl font-semibold tracking-tight">No Properties Found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or check back later.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
