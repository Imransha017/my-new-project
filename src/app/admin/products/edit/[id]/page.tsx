
'use client';

import ProductForm from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { doc, getDoc } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { notFound, useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { handleUpdateProduct } from "@/app/admin/products/actions";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";


export default function EditProductPage({ params }: { params: { id: string } }) {
    const { toast } = useToast();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    
    const action = handleUpdateProduct.bind(null, params.id);
    const [state, formAction] = useActionState(action, { message: '' });

    useEffect(() => {
        if (!params.id) return;
        async function getProduct(id: string) {
            setLoading(true);
            const productRef = doc(db, 'products', id);
            const productSnap = await getDoc(productRef);

            if (!productSnap.exists()) {
                notFound();
            }
            
            const data = productSnap.data();
            const image = Array.isArray(data.image) ? data.image : [data.image];

            setProduct({ id: productSnap.id, ...data, image } as Product);
            setLoading(false);
        }

        getProduct(params.id);
    }, [params.id]);

    useEffect(() => {
        if (state?.message) {
            toast({
                title: state.message.includes('success') ? 'Success' : 'Error',
                description: state.message,
                variant: state.message.includes('success') ? 'default' : 'destructive',
            });
        }
    }, [state, toast]);

    if (loading) {
        return <div>Loading...</div>; // Or a skeleton loader
    }

    if (!product) {
        return notFound();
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
            <ProductForm product={product} formAction={formAction}/>
        </div>
    );
}
