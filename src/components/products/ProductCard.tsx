import Image from 'next/image';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { Download } from 'lucide-react';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden transition-shadow duration-300 hover:shadow-xl flex flex-col">
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          data-ai-hint="product photo"
        />
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="text-base font-semibold mb-1 leading-tight flex-grow">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-2">SKU: {product.id.substring(0, 8)}</p>
        <p className="text-xl font-bold text-primary mb-4">
          ৳{product.price.toFixed(0)}
        </p>
        <div className="flex items-center gap-2 mt-auto">
          <Button className="w-full">
            অর্ডার করুন
          </Button>
          <Button variant="outline" size="icon">
            <Download className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
