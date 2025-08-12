
import { products } from '@/lib/placeholder-data';
import type { Product } from '@/lib/types';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Star, TrendingUp } from 'lucide-react';
import SocialShareButtons from '@/components/products/SocialShareButtons';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = products.find((p) => p.id === params.id);

  if (!product) {
    notFound();
  }

  const profitMargin = product.price - product.resellerPrice;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 md:gap-12">
        <div className="aspect-square relative rounded-lg overflow-hidden border">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint="product photo"
          />
        </div>
        <div>
          <Badge variant="secondary" className="mb-2">{product.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 font-headline">{product.name}</h1>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-5 w-5 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
              ))}
            </div>
            <span className="text-muted-foreground text-sm">(123 ratings)</span>
          </div>
          <p className="text-lg text-muted-foreground mb-6">
            {product.description}
          </p>
          <Card className="mb-6 bg-secondary/50">
            <CardHeader>
              <CardTitle className="text-lg">Reseller Pricing</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Retail Price</p>
                <p className="text-2xl font-bold">৳{product.price.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Your Price</p>
                <p className="text-2xl font-bold text-primary">৳{product.resellerPrice.toFixed(2)}</p>
              </div>
              <div className="col-span-2 bg-background p-3 rounded-md flex items-center gap-3">
                <div className="bg-green-100 dark:bg-green-900 p-2 rounded-full">
                    <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Potential Profit</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">৳{profitMargin.toFixed(2)} per sale</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" className="flex-1">
              <ShoppingCart className="mr-2 h-5 w-5" /> Add to Your List
            </Button>
            <div className="flex-1 flex items-center justify-center">
              <SocialShareButtons url={`/products/${product.id}`} title={product.name} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
