

'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import ProductCard from "@/components/products/ProductCard";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, 'products');
  const q = query(productsCol, orderBy('name'));
  const productSnapshot = await getDocs(q);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

export default async function DashboardProductsPage() {
    const products = await getProducts();

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">পণ্যসমূহ</h1>
                </div>
            </div>
            
            <div className="mb-6 bg-white p-4 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="পণ্যের নাম বা SKU দিয়ে অনুসন্ধান করুন..." 
                            className="pl-10 h-11"
                        />
                    </div>
                    <div>
                        <Select>
                            <SelectTrigger className="h-11">
                                <SelectValue placeholder="সকল বিভাগ" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">সকল বিভাগ</SelectItem>
                                <SelectItem value="mens-clothing">পুরুষদের পোশাক</SelectItem>
                                <SelectItem value="womens-clothing">নারীদের পোশাক</SelectItem>
                                <SelectItem value="kids-clothing">শিশুদের পোশাক</SelectItem>
                                <SelectItem value="couple-collection">কাপল কালেকশন</SelectItem>
                                <SelectItem value="accessories-gadgets">এক্সেসরিজ ও গ্যাজেটস</SelectItem>
                                <SelectItem value="home-decor">হোম ডেকর</SelectItem>
                                <SelectItem value="winter-collection">শীতকালীন পোশাক</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    );
}
