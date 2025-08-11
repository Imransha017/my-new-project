
'use client';

import { useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleAddProduct, handleUpdateProduct } from '@/app/admin/products/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
import { useRouter } from 'next/navigation';


function SaveButton({ isEdit }: { isEdit: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" form="product-form" disabled={pending} className="w-full">
             {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                </>
            ) : (
                <>
                    <Save className="mr-2 h-4 w-4" />
                    {isEdit ? 'Update Product' : 'Save Product'}
                </>
            )}
        </Button>
    )
}

export default function ProductForm({ product }: { product?: Product }) {
  const { toast } = useToast();
  const router = useRouter();
  const isEdit = !!product;

  const action = isEdit ? handleUpdateProduct.bind(null, product.id) : handleAddProduct;
  
  const [productState, productFormAction] = useActionState(action, { message: '' });

  useEffect(() => {
    if (productState?.message) {
       toast({
        title: productState.message.includes('success') ? 'Success' : 'Error',
        description: productState.message,
        variant: productState.message.includes('success') ? 'default' : 'destructive',
      });
      if (productState.message.includes('success') && !isEdit) {
        // Reset form or redirect
        const form = document.getElementById('product-form') as HTMLFormElement;
        form.reset();
        router.push('/admin/products');
      }
    }
  }, [productState, toast, isEdit, router]);

  return (
    <div className="max-w-2xl mx-auto">
       <form id="product-form" action={productFormAction} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Product' : 'Product Details'}</CardTitle>
            <CardDescription>{isEdit ? 'Update the details for the product.' : 'Enter the main details for the product.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input id="product-name" name="name" placeholder="e.g., Premium Wireless Headphones" defaultValue={product?.name} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="image">Image URL</Label>
                <Input id="image" name="image" placeholder="https://example.com/image.png" defaultValue={product?.image}/>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="reseller-price">Reseller Price</Label>
                    <Input id="reseller-price" name="resellerPrice" type="number" placeholder="99.99" step="0.01" defaultValue={product?.resellerPrice}/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="retail-price">Retail Price</Label>
                    <Input id="retail-price" name="price" type="number" placeholder="129.99" step="0.01" defaultValue={product?.price}/>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" name="category" placeholder="Electronics" defaultValue={product?.category}/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input id="stock" name="stock" type="number" placeholder="50" defaultValue={product?.stock}/>
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe the product..."
                rows={8}
                defaultValue={product?.description}
              />
            </div>
          </CardContent>
          <CardFooter>
            <SaveButton isEdit={isEdit} />
          </CardFooter>
        </Card>
        </form>
    </div>
  );
}
