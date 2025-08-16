
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { Download } from 'lucide-react';
import Link from 'next/link';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.image || product.image.length === 0) {
        console.error('No image to download');
        return;
    }
    try {
      const imageUrl = product.image[0];
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const filename = imageUrl.split('/').pop()?.split('?')[0] || `${product.name.replace(/\s+/g, '_')}.png`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };


  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden transition-shadow duration-300 hover:shadow-xl flex flex-col">
      <Link href={`/dashboard/products/${product.id}`} className="block relative aspect-[4/3] w-full">
        <Image
          src={product.image && product.image.length > 0 && product.image[0] ? product.image[0] : 'https://placehold.co/600x400.png'}
          alt={product.name}
          fill
          className="object-cover"
          data-ai-hint="product photo"
        />
      </Link>
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="text-base font-semibold mb-1 leading-tight flex-grow">
          <Link href={`/dashboard/products/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground mb-2">SKU: {product.sku}</p>
        <p className="text-xl font-bold text-primary mb-4">
          ৳{product.price.toFixed(0)}
        </p>
        <div className="flex items-center gap-2 mt-auto">
            <Button className="w-full" asChild>
                <Link href={`/dashboard/products/${product.id}`}>
                    অর্ডার করুন
                </Link>
            </Button>
          <Button variant="outline" size="icon" onClick={handleDownload} aria-label="Download Image" disabled={!product.image || product.image.length === 0}>
            <Download className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
