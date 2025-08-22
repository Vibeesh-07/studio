import { Logo } from '@/components/logo';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-4">
            <Logo />
            <p className="text-sm text-muted-foreground">The future of real estate auctions. Buy and sell properties with confidence.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-3">
            <div className="flex flex-col gap-3">
              <h4 className="font-semibold">Company</h4>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">About Us</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Careers</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Press</Link>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="font-semibold">Resources</h4>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Blog</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Help Center</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Contact Us</Link>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="font-semibold">Legal</h4>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms of Service</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Cookie Policy</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} BidHome, Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
