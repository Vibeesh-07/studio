'use client'

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Gavel, Home } from "lucide-react";
import { PropertyCard } from "@/components/property-card";
import { useCollection } from "react-firebase-hooks/firestore";
import { collection, query, where, getDocs, collectionGroup } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import type { Property } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [user, loading] = useAuthState(auth);
  const [totalBids, setTotalBids] = useState(0);
  const [bidsLoading, setBidsLoading] = useState(true);

  const userPropertiesQuery = user ? query(collection(db, "properties"), where("seller", "==", user.uid)) : null;
  const [userPropertiesCollection, propertiesLoading] = useCollection(userPropertiesQuery);
  const userProperties = userPropertiesCollection?.docs.map(d => ({ id: d.id, ...d.data() })) as Property[] || [];
  
  useEffect(() => {
    if (user && !propertiesLoading) {
      const fetchBids = async () => {
        setBidsLoading(true);
        if (userProperties.length === 0) {
            setTotalBids(0);
            setBidsLoading(false);
            return;
        }
        
        try {
            const bidsQuery = query(collectionGroup(db, 'bids'), where('propertySeller', '==', user.uid));
            const bidsSnapshot = await getDocs(bidsQuery);
            setTotalBids(bidsSnapshot.size);
        } catch (error) {
            console.error("Error fetching total bids:", error);
            setTotalBids(0);
        } finally {
            setBidsLoading(false);
        }
      };
      fetchBids();
    }
  }, [user, propertiesLoading, userProperties.length]);


  const activeListings = userProperties.filter(p => p.endDate.toDate() > new Date());
  const soldListings = userProperties.filter(p => p.endDate.toDate() <= new Date());
  const totalSalesValue = soldListings.reduce((acc, p) => acc + p.currentBid, 0);
  
  const isLoading = loading || propertiesLoading || bidsLoading;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/40">
        <div className="container py-12">
          <h1 className="text-3xl font-bold tracking-tight">Seller Dashboard</h1>
          {isLoading ? (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
                  <Home className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activeListings.length}</div>
                  <p className="text-xs text-muted-foreground">Properties currently up for auction.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bids Received</CardTitle>
                  <Gavel className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalBids}</div>
                  <p className="text-xs text-muted-foreground">Across all your listings.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Sales Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totalSalesValue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">From {soldListings.length} sold properties.</p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="mt-8">
            <Tabs defaultValue="active">
              <TabsList>
                <TabsTrigger value="active">Active Listings</TabsTrigger>
                <TabsTrigger value="sold">Sold</TabsTrigger>
                <TabsTrigger value="bids">My Bids</TabsTrigger>
              </TabsList>
              <TabsContent value="active" className="mt-4">
                {isLoading ? (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-96" />)}
                  </div>
                ) : activeListings.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {activeListings.map(property => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : (
                   <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center">
                      <h3 className="text-2xl font-semibold tracking-tight">No Active Listings</h3>
                      <p className="text-muted-foreground">Properties you list for auction will appear here.</p>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="sold" className="mt-4">
                 {soldListings.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {soldListings.map(property => (
                        <PropertyCard key={property.id} property={property} />
                        ))}
                    </div>
                    ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center">
                        <h3 className="text-2xl font-semibold tracking-tight">No Sold Properties</h3>
                        <p className="text-muted-foreground">Completed auctions will appear here.</p>
                    </div>
                 )}
              </TabsContent>
              <TabsContent value="bids" className="mt-4">
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center">
                    <h3 className="text-2xl font-semibold tracking-tight">No Bids Placed</h3>
                    <p className="text-muted-foreground">Properties you bid on will appear here.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
