
'use client';

import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleAddProduct } from '@/app/admin/products/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFormState } from 'react-dom';


function SaveButton() {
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
                    Save Product
                </>
            )}
        </Button>
    )
}

export default function ProductForm() {
  const { toast } = useToast();
  
  const [description, setDescription] = useState('');

  const [productState, productFormAction] = useFormState(handleAddProduct, { message: '' });

  useEffect(() => {
    if (productState?.message) {
       toast({
        title: productState.message.includes('success') ? 'Success' : 'Error',
        description: productState.message,
        variant: productState.message.includes('success') ? 'default' : 'destructive',
      });
    }
  }, [productState, toast]);

  return (
    <div className="max-w-2xl mx-auto">
       <form id="product-form" action={productFormAction} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
            <CardDescription>Enter the main details for the product.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input id="product-name" name="name" placeholder="e.g., Premium Wireless Headphones" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="image">Image URL</Label>
                <Input id="image" name="image" placeholder="https://example.com/image.png" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="reseller-price">Reseller Price</Label>
                    <Input id="reseller-price" name="resellerPrice" type="number" placeholder="99.99" step="0.01" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="retail-price">Retail Price</Label>
                    <Input id="retail-price" name="price" type="number" placeholder="129.99" step="0.01" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" name="category" placeholder="Electronics" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input id="stock" name="stock" type="number" placeholder="50" />
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Product Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe the product..."
                rows={8}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <SaveButton />
          </CardFooter>
        </Card>
        </form>
    </div>
  );
}
