'use client'

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { db, auth } from '@/lib/firebase';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';

const propertySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  propertyType: z.enum(['villa', 'plot'], { required_error: "Please select a property type." }),
  address: z.string().min(10, "Address must be at least 10 characters long."),
  startingBid: z.coerce.number().min(1000, "Starting bid must be at least $1,000."),
  auctionEndDate: z.date({ required_error: "Auction end date is required." }),
  description: z.string().min(50, "Description must be at least 50 characters long."),
});

export default function ListPropertyPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [user] = useAuthState(auth);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof propertySchema>>({
        resolver: zodResolver(propertySchema),
        defaultValues: {
            title: "",
            propertyType: undefined,
            address: "",
            startingBid: 1000,
            description: "",
            auctionEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
    });
    
    async function onSubmit(values: z.infer<typeof propertySchema>) {
        if (!user) {
            toast({ variant: "destructive", title: "Not Authenticated", description: "You must be logged in to list a property." });
            return;
        }

        setIsSubmitting(true);

        try {
            const propertyData: any = {
                title: values.title,
                type: values.propertyType,
                address: values.address,
                startingBid: values.startingBid,
                currentBid: values.startingBid,
                endDate: Timestamp.fromDate(values.auctionEndDate),
                description: values.description,
                images: [],
                seller: user.uid,
                createdAt: Timestamp.now(),
                specs: {},
            };
            
            if (values.propertyType === 'villa') {
                propertyData.specs = {
                    bedrooms: 3,
                    bathrooms: 2,
                    area: 1800,
                };
            } else if (values.propertyType === 'plot') {
                propertyData.specs = {
                    lotSize: 5,
                };
            }

            // Create property document in Firestore
            await addDoc(collection(db, "properties"), propertyData);

            toast({
                title: "Property Listed!",
                description: "Your property is now live for auction.",
            });
            router.push('/');

        } catch (error) {
            console.error("Error listing property:", error);
            toast({ variant: "destructive", title: "Listing Failed", description: "Something went wrong. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 bg-muted/40">
                <div className="container py-12">
                    <h1 className="text-3xl font-bold tracking-tight">List a New Property</h1>
                    <p className="text-muted-foreground">Fill out the details below to put your property up for auction.</p>
                    
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 grid gap-8 md:grid-cols-3">
                            <div className="space-y-8 md:col-span-2">
                                <Card>
                                    <CardHeader><CardTitle>Property Details</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        <FormField control={form.control} name="title" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Property Title</FormLabel>
                                                <FormControl><Input placeholder="e.g., Modern Downtown Loft" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="propertyType" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Property Type</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a type" /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="villa">Villa / Apartment</SelectItem>
                                                        <SelectItem value="plot">Plot / Land</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="address" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Property Address</FormLabel>
                                                <FormControl><Input placeholder="e.g., 123 Main St, Anytown, USA" {...field} /></FormControl>
                                                <FormDescription>We'll show this on a map.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="description" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Detailed Description & Specs</FormLabel>
                                                <FormControl><Textarea placeholder="Describe your property's key features, condition, and any specifications..." rows={6} {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="space-y-8 md:col-span-1">
                                <Card>
                                    <CardHeader><CardTitle>Auction Details</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        <FormField control={form.control} name="startingBid" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Starting Bid ($)</FormLabel>
                                                <FormControl><Input type="number" placeholder="e.g., 500000" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="auctionEndDate" render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Auction End Date</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    </CardContent>
                                </Card>

                                <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
                                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                  {isSubmitting ? 'Listing...' : 'List Property'}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </main>
            <Footer />
        </div>
    );
}
