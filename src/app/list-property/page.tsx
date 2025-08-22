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
import Image from 'next/image';
import { Calendar as CalendarIcon, UploadCloud, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const propertySchema = z.object({
  propertyType: z.enum(['villa', 'plot'], { required_error: "Please select a property type." }),
  address: z.string().min(10, "Address must be at least 10 characters long."),
  startingBid: z.coerce.number().min(1000, "Starting bid must be at least $1,000."),
  auctionEndDate: z.date({ required_error: "Auction end date is required." }),
  description: z.string().min(50, "Description must be at least 50 characters long."),
  photos: z.any(),
});

export default function ListPropertyPage() {
    const { toast } = useToast();
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const form = useForm<z.infer<typeof propertySchema>>({
        resolver: zodResolver(propertySchema),
        defaultValues: {
            propertyType: undefined,
            address: "",
            startingBid: undefined,
            description: "",
            auctionEndDate: undefined,
            photos: undefined,
        },
    });
    
    function onSubmit(values: z.infer<typeof propertySchema>) {
        console.log(values);
        toast({
            title: "Property Listed!",
            description: "Your property is now live for auction.",
        });
        form.reset();
        setImagePreviews([]);
    }

    const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const files = Array.from(event.target.files);
            if(files.length + imagePreviews.length > 10){
                toast({ variant: "destructive", title: "Too many photos", description: "You can upload a maximum of 10 photos." });
                return;
            }
            const newPreviews = files.map(file => URL.createObjectURL(file));
            setImagePreviews(prev => [...prev, ...newPreviews]);
        }
    }

    const removeImage = (index: number) => {
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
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

                                <Card>
                                    <CardHeader><CardTitle>Photos</CardTitle></CardHeader>
                                    <CardContent>
                                        <FormField control={form.control} name="photos" render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <div className="flex items-center justify-center w-full">
                                                        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted">
                                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                                <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground"/>
                                                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                                                <p className="text-xs text-muted-foreground">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
                                                            </div>
                                                            <Input id="dropzone-file" type="file" className="hidden" multiple onChange={handlePhotoUpload} accept="image/*" />
                                                        </label>
                                                    </div> 
                                                </FormControl>
                                                <FormDescription>Upload 3-10 photos of your property.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        {imagePreviews.length > 0 && (
                                            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {imagePreviews.map((src, index) => (
                                                    <div key={index} className="relative group">
                                                        <Image src={src} alt={`Preview ${index + 1}`} width={200} height={150} className="rounded-md object-cover w-full h-full" />
                                                        <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(index)}>
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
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
                                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date() || date < new Date("1900-01-01")} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                    </CardContent>
                                </Card>

                                <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">List Property</Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </main>
            <Footer />
        </div>
    );
}
