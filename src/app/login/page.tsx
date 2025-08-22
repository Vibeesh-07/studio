'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (userType: 'buyer' | 'seller') => {
    // In a real app, you'd perform authentication here.
    // For this prototype, we'll just simulate a successful login.
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userType', userType);
    router.push('/');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
          <div className="mb-4 flex justify-center">
            <Logo />
          </div>
          <Tabs defaultValue="buyer" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="buyer">Buyer Login</TabsTrigger>
              <TabsTrigger value="seller">Seller Login</TabsTrigger>
            </TabsList>
            <TabsContent value="buyer">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle>Welcome Buyer</CardTitle>
                  <CardDescription>Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="buyer-username">Username</Label>
                    <Input id="buyer-username" placeholder="your_username" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="buyer-password">Password</Label>
                    <Input id="buyer-password" type="password" required />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                  <Button className="w-full" onClick={() => handleLogin('buyer')}>Login as Buyer</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            <TabsContent value="seller">
               <Card>
                <CardHeader className="text-center">
                  <CardTitle>Welcome Seller</CardTitle>
                  <CardDescription>Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="seller-username">Username</Label>
                    <Input id="seller-username" placeholder="your_username" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seller-password">Password</Label>
                    <Input id="seller-password" type="password" required />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                  <Button className="w-full" onClick={() => handleLogin('seller')}>Login as Seller</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
           <p className="mt-4 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Sign up
              </Link>
            </p>
      </div>
    </div>
  )
}
