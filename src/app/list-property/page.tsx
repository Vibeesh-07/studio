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
import { Calendar as CalendarIcon, Loader2, UploadCloud, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { db, storage, auth } from '@/lib/firebase';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';

const propertySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  propertyType: z.enum(['villa', 'plot'], { required_error: "Please select a property type." }),
  address: z.string().min(10, "Address must be at least 10 characters long."),
  startingBid: z.coerce.number().min(1000, "Starting bid must be at least $1,000."),
  auctionEndDate: z.date({ required_error: "Auction end date is required." }),
  description: z.string().min(50, "Description must be at least 50 characters long."),
  photos: z.custom<File[]>().refine(files => files?.length >= 1, "At least one photo is required."),
});

type UploadedImage = {
    file: File;
    preview: string;
}

export default function ListPropertyPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [user] = useAuthState(auth);
    const [imageFiles, setImageFiles] = useState<UploadedImage[]>([]);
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
            photos: [],
        },
    });
    
    async function onSubmit(values: z.infer<typeof propertySchema>) {
        if (!user) {
            toast({ variant: "destructive", title: "Not Authenticated", description: "You must be logged in to list a property." });
            return;
        }

        setIsSubmitting(true);

        try {
            // 1. Upload images to Firebase Storage
            const imageUrls = await Promise.all(
                imageFiles.map(async (img) => {
                    const storageRef = ref(storage, `properties/${user.uid}/${Date.now()}_${img.file.name}`);
                    await uploadBytes(storageRef, img.file);
                    const url = await getDownloadURL(storageRef);
                    return { url, hint: "property image" }; // Add AI hint generation later if needed
                })
            );

            // 2. Create property document in Firestore
            await addDoc(collection(db, "properties"), {
                title: values.title,
                type: values.propertyType,
                address: values.address,
                startingBid: values.startingBid,
                currentBid: values.startingBid,
                endDate: Timestamp.fromDate(values.auctionEndDate),
                description: values.description,
                images: imageUrls,
                seller: user.uid,
                createdAt: Timestamp.now(),
                 specs: { // Dummy specs for now
                    bedrooms: values.propertyType === 'villa' ? 3 : undefined,
                    bathrooms: values.propertyType === 'villa' ? 2 : undefined,
                    area: values.propertyType === 'villa' ? 1800 : undefined,
                    lotSize: values.propertyType === 'plot' ? 5 : undefined,
                },
            });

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

    const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const files = Array.from(event.target.files);
            if(files.length + imageFiles.length > 10){
                toast({ variant: "destructive", title: "Too many photos", description: "You can upload a maximum of 10 photos." });
                return;
            }
            const newImages: UploadedImage[] = files.map(file => ({
                file,
                preview: URL.createObjectURL(file)
            }));
            
            const allImages = [...imageFiles, ...newImages];
            setImageFiles(allImages);

            // Update form value
            const allFiles = allImages.map(img => img.file);
            form.setValue('photos', allFiles, { shouldValidate: true });
        }
    }

    const removeImage = (index: number) => {
        const remainingImages = imageFiles.filter((_, i) => i !== index);
        setImageFiles(remainingImages);
        const remainingFiles = remainingImages.map(img => img.file);
        form.setValue('photos', remainingFiles, { shouldValidate: true });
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
                                                                <p className="text-xs text-muted-foreground">PNG or JPG (MAX. 10 files)</p>
                                                            </div>
                                                            <Input id="dropzone-file" type="file" className="hidden" multiple onChange={handlePhotoUpload} accept="image/png, image/jpeg" />
                                                        </label>
                                                    </div> 
                                                </FormControl>
                                                <FormDescription>Upload 1-10 photos of your property.</FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        {imageFiles.length > 0 && (
                                            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {imageFiles.map((img, index) => (
                                                    <div key={index} className="relative group">
                                                        <Image src={img.preview} alt={`Preview ${index + 1}`} width={200} height={150} className="rounded-md object-cover w-full h-full" />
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
