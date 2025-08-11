'use client';

import { useEffect, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { handleGenerateDescription, handleAddProduct } from '@/app/admin/products/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Wand2, Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function GenerationButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" form="ai-form" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Wand2 className="mr-2 h-4 w-4" />
          Generate with AI
        </>
      )}
    </Button>
  );
}

function SaveButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" form="product-form" disabled={pending}>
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
  
  const [generatedDesc, setGeneratedDesc] = useState('');

  const [aiState, aiFormAction] = useFormState(handleGenerateDescription, { message: '', description: '' });
  const [productState, productFormAction] = useFormState(handleAddProduct, { message: '' });

  useEffect(() => {
    if (aiState.message) {
      toast({
        title: aiState.message.includes('success') ? 'Success' : 'Error',
        description: aiState.message,
        variant: aiState.message.includes('success') ? 'default' : 'destructive',
      });
      if (aiState.description) {
        setGeneratedDesc(aiState.description);
      }
    }
  }, [aiState, toast]);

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
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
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
                value={generatedDesc}
                onChange={(e) => setGeneratedDesc(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        </form>
      </div>
      <div>
        <Card>
          <form id="ai-form" action={aiFormAction}>
            <CardHeader>
              <CardTitle>AI Description Generator</CardTitle>
              <CardDescription>
                Provide keywords and attributes to generate a compelling product description.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords</Label>
                <Input id="keywords" name="keywords" placeholder="e.g., wireless, noise-cancelling, bluetooth" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attributes">Attributes</Label>
                <Input id="attributes" name="attributes" placeholder="e.g., black, 24-hour battery, foldable" />
              </div>
            </CardContent>
          </form>
          <CardFooter className="flex justify-between">
            <GenerationButton />
            <SaveButton />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
