
'use server';

import ProductForm from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { doc, getDoc } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { notFound } from "next/navigation";

async function getProduct(id: string): Promise<Product | null> {
    const productRef = doc(db, 'products', id);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) {
        return null;
    }
    
    return { id: productSnap.id, ...productSnap.data() } as Product;
}

export default async function EditProductPage({ params }: { params: { id: string } }) {
    const product = await getProduct(params.id);

    if (!product) {
        notFound();
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/products">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Edit Product</h1>
                    <p className="text-muted-foreground">Update the details for "{product.name}".</p>
                </div>
            </div>
            <ProductForm product={product} />
        </div>
    );
}
