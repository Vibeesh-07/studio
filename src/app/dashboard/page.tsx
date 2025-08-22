import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Gavel, Home } from "lucide-react";
import { properties as allProperties } from "@/lib/mock-data";
import { PropertyCard } from "@/components/property-card";

export default function DashboardPage() {
  const userProperties = allProperties.filter(p => p.seller === 'John Doe');
  const activeListings = userProperties.filter(p => p.endDate > new Date());
  const soldListings = userProperties.filter(p => p.endDate <= new Date());
  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/40">
        <div className="container py-12">
          <h1 className="text-3xl font-bold tracking-tight">Seller Dashboard</h1>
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
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">Across all your listings.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$1,250,000</div>
                <p className="text-xs text-muted-foreground">From {soldListings.length} sold properties.</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <Tabs defaultValue="active">
              <TabsList>
                <TabsTrigger value="active">Active Listings</TabsTrigger>
                <TabsTrigger value="sold">Sold</TabsTrigger>
                <TabsTrigger value="bids">My Bids</TabsTrigger>
              </TabsList>
              <TabsContent value="active" className="mt-4">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {activeListings.map(property => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="sold" className="mt-4">
                 <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-12 text-center">
                    <h3 className="text-2xl font-semibold tracking-tight">No Sold Properties</h3>
                    <p className="text-muted-foreground">Completed auctions will appear here.</p>
                </div>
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
