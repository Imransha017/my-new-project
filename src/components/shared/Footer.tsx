import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Emran Shop BD. All rights reserved.
          </p>
          <nav className="flex gap-4">
            <Link href="/about" className="text-sm hover:underline">About</Link>
            <Link href="/contact" className="text-sm hover:underline">Contact</Link>
            <Link href="/privacy" className="text-sm hover:underline">Privacy Policy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
