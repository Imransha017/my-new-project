import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <ShoppingCart className="h-7 w-7 text-primary" />
      <span className="text-xl font-bold tracking-tight text-primary font-headline">
        Emran Shop BD
      </span>
    </Link>
  );
}
