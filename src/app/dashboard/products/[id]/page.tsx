
'use client';

import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { notFound, useRouter } from 'next/navigation';
import type { Product } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download, Heart, Info, ShoppingCart, Star, Copy, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCart } from '@/hooks/use-cart';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";

async function getProduct(id: string): Promise<Product | null> {
    const productRef = doc(db, 'products', id);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
        return null;
    }
    return { id: productSnap.id, ...productSnap.data() } as Product;
}


export default function ResellerProductDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const { addItem } = useCart();
    const { toast } = useToast();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isCopied, setIsCopied] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState('No Size');
    const [sellPrice, setSellPrice] = useState(0);
    const [api, setApi] = useState<CarouselApi>()
    const [currentSlide, setCurrentSlide] = useState(0)

    useEffect(() => {
        if (!params.id) return;
        const fetchProduct = async () => {
            setLoading(true);
            const productData = await getProduct(params.id);
            if (!productData) {
                notFound();
            }
            setProduct(productData);
            setSellPrice(productData?.price || 0);
            setLoading(false);
        };
        fetchProduct();
    }, [params.id]);

     useEffect(() => {
        if (!api) {
            return
        }

        setCurrentSlide(api.selectedScrollSnap())
        api.on("select", () => {
            setCurrentSlide(api.selectedScrollSnap())
        })
    }, [api])

    const handleDownload = async () => {
        if (!product?.image || product.image.length === 0) return;
        const imageUrl = product.image[currentSlide];
        if (!imageUrl) return;

        try {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          const filename = imageUrl.split('/').pop()?.split('?')[0] || `${product.name.replace(/\s+/g, '_')}-${currentSlide + 1}.png`;
          link.setAttribute('download', filename);
          document.body.appendChild(link);
          link.click();
          link.parentNode?.removeChild(link);
          window.URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Error downloading image:', error);
           toast({
                title: 'Error',
                description: 'Failed to download image.',
                variant: 'destructive',
            });
        }
    };
    
    const handleCopy = () => {
        if (!product) return;
        const textToCopy = `Product: ${product.name}\nDescription: ${product.description}`;
        navigator.clipboard.writeText(textToCopy);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleAddToCart = () => {
        if (!product) return;

        if (sellPrice < product.resellerPrice) {
            toast({
                title: 'ত্রুটি',
                description: 'বিক্রয় মূল্য অবশ্যই রিসেলার মূল্যের সমান বা তার বেশি হতে হবে।',
                variant: 'destructive',
            });
            return;
        }

        addItem({
            id: product.id,
            name: product.name,
            image: product.image?.[0] || '',
            quantity,
            size: selectedSize,
            price: sellPrice,
            resellerPrice: product.resellerPrice,
            sku: product.sku,
        });
        router.push('/dashboard/cart');
    };

    const calculateSuggestedPrice = (price: number) => {
        if (price >= 1 && price <= 300) {
            return price + 100;
        } else if (price > 300 && price <= 600) {
            return price + 200;
        } else if (price > 600 && price <= 800) {
            return price + 250;
        } else if (price > 800 && price <= 1500) {
            return price + 300;
        } else if (price > 1500 && price <= 2000) {
            return price + 350;
        } else if (price > 2000 && price <= 2500) {
            return price + 400;
        } else if (price > 2500) {
            return price + 450;
        }
        return price; 
    };

    if (loading || !product) {
        return <div className="p-8">Loading...</div>;
    }
    
    const suggestedPrice = calculateSuggestedPrice(product.price);

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
            <h1 className="text-3xl font-bold tracking-tighter font-headline mb-6">পণ্যের বিবরণ</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Side - Image */}
                <div className="space-y-4">
                    <Carousel setApi={setApi} className="w-full">
                        <CarouselContent>
                            {product.image && product.image.length > 0 ? (
                                product.image.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="bg-white border rounded-lg overflow-hidden aspect-square relative">
                                            <Image
                                                src={img}
                                                alt={`${product.name} - image ${index + 1}`}
                                                fill
                                                className="object-contain"
                                                data-ai-hint="product photo"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))
                            ) : (
                                 <CarouselItem>
                                    <div className="bg-white border rounded-lg overflow-hidden aspect-square relative">
                                        <Image
                                            src={'https://placehold.co/600x600.png'}
                                            alt={product.name}
                                            fill
                                            className="object-contain"
                                            data-ai-hint="product photo placeholder"
                                        />
                                    </div>
                                </CarouselItem>
                            )}
                        </CarouselContent>
                         {product.image && product.image.length > 1 && (
                            <>
                                <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10" />
                                <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10" />
                            </>
                        )}
                    </Carousel>
                    <div className="grid grid-cols-2 gap-4">
                        <Button variant="outline" onClick={handleDownload} disabled={!product.image || product.image.length === 0}>
                            <Download className="mr-2 h-4 w-4" />
                            ছবি ডাউনলোড
                        </Button>
                        <Button variant="outline">
                            <Heart className="mr-2 h-4 w-4" />
                            ফেভারিট
                        </Button>
                    </div>
                </div>

                {/* Right Side - Details */}
                <div className="space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-lg text-muted-foreground">প্রাইস:</p>
                            <p className="text-3xl font-bold text-primary">৳{product.resellerPrice.toFixed(0)}</p>
                        </div>
                        <div className="text-right">
                             <div className="flex items-center justify-end gap-1 text-green-600">
                                <p className="font-semibold">স্টক:</p>
                                <p>{product.stock > 0 ? 'আছে' : 'নাই'}</p>
                            </div>
                            <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`h-5 w-5 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                ))}
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-md flex items-center gap-3">
                        <Info className="h-6 w-6"/>
                        <span>প্রোডাক্টের সাজেস্টেড বিক্রয় মূল্য সর্বোচ্চ ৳{suggestedPrice.toFixed(0)} টাকা।</span>
                    </div>

                    <p className="text-md"><span className="font-semibold">SKU:</span> {product.sku}</p>

                    <div>
                        <Label className="text-md font-semibold mb-2 block">সাইজ:</Label>
                        <RadioGroup value={selectedSize} onValueChange={setSelectedSize} className="flex items-center gap-4">
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="No Size" id="no-size" />
                                <Label htmlFor="no-size">No Size</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="M" id="m" />
                                <Label htmlFor="m">M</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="L" id="l" />
                                <Label htmlFor="l">L</Label>
                            </div>
                             <div className="flex items-center space-x-2">
                                <RadioGroupItem value="XL" id="xl" />
                                <Label htmlFor="xl">XL</Label>
                            </div>
                        </RadioGroup>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="quantity" className="font-semibold">পরিমাণ/পিস</Label>
                            <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} className="mt-1" />
                        </div>
                        <div>
                            <Label htmlFor="sell-price" className="font-semibold">বিক্রয়-মূল্য</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">৳</span>
                                <Input id="sell-price" type="number" value={sellPrice} onChange={e => setSellPrice(parseFloat(e.target.value) || 0)} placeholder="0" className="mt-1 pl-7" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-3 rounded-md text-sm">
                        বিক্রয় মূল্যের জায়গায় শুধু প্রোডাক্ট এর প্রাইজ লিখুন, কুরিয়ার চার্জের অপশন পরবর্তী পেইজে পাবেন।
                    </div>

                    <Button size="lg" className="w-full bg-green-600 hover:bg-green-700 text-lg" onClick={handleAddToCart}>
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        অর্ডার তালিকায় অ্যাড করুন
                    </Button>
                </div>
            </div>

             <div className="mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>পণ্যের বিবরণ</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <h3 className="font-bold text-lg">{product.name}</h3>
                        <p className="whitespace-pre-wrap">{product.description}</p>
                        
                        <Button variant="outline" onClick={handleCopy}>
                            <Copy className="mr-2 h-4 w-4" />
                            {isCopied ? 'কপি হয়েছে!' : 'কপি করুন'}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
