'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signInAnonymously } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async () => {
    try {
      await signInAnonymously(auth);
      router.push('/');
    } catch (error) {
       console.error("Anonymous sign-in failed", error);
      toast({
        variant: "destructive",
        title: "Sign up Failed",
        description: "Could not sign you up. Please try again.",
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <Logo />
            </div>
            <CardTitle>Create an Account</CardTitle>
            <CardDescription>Join BidHome to start your real estate journey.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Continue as a guest to browse, bid, and list properties.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button className="w-full" onClick={handleSignup}>Join as Guest</Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Login
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
