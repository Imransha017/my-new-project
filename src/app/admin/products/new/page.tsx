
'use client';

import ProductForm from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActionState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { handleAddProduct } from "@/app/admin/products/actions";

export default function NewProductPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [state, formAction] = useActionState(handleAddProduct, { message: '' });

    useEffect(() => {
        if (state?.message) {
           toast({
            title: state.message.includes('success') ? 'Success' : 'Error',
            description: state.message,
            variant: state.message.includes('success') ? 'default' : 'destructive',
          });
          if (state.message.includes('success')) {
            router.push('/admin/products');
          }
        }
    }, [state, toast, router]);


    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/products">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Add New Product</h1>
                    <p className="text-muted-foreground">Fill in the details below to create a new product.</p>
                </div>
            </div>
            <ProductForm formAction={formAction} />
        </div>
    );
}
