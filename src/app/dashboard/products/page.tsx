
'use server';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import ProductCard from "@/components/products/ProductCard";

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
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">My Products</h1>
                    <p className="text-muted-foreground">Browse and manage products available for reselling.</p>
                </div>
                 <Button asChild>
                    <Link href="/dashboard/add-product">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Product to My Store
                    </Link>
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Available Products</CardTitle>
                    <CardDescription>Here are all the products available for you to sell.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
