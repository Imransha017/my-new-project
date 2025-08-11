'use client';

import { useEffect } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { handleGenerateDescription, State } from '@/app/admin/products/actions';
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
    <Button type="submit" disabled={pending}>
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

export default function ProductForm() {
  const { toast } = useToast();
  const initialState: State = { message: '', description: '' };
  const [state, formAction] = useFormState(handleGenerateDescription, initialState);

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.message.includes('success') ? 'Success' : 'Error',
        description: state.message,
        variant: state.message.includes('success') ? 'default' : 'destructive',
      });
    }
  }, [state, toast]);

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
            <CardDescription>Enter the main details for the product.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input id="product-name" placeholder="e.g., Premium Wireless Headphones" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="reseller-price">Reseller Price</Label>
                    <Input id="reseller-price" type="number" placeholder="99.99" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="retail-price">Retail Price</Label>
                    <Input id="retail-price" type="number" placeholder="129.99" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" placeholder="Electronics" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stock">Stock</Label>
                    <Input id="stock" type="number" placeholder="50" />
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div>
        <form action={formAction}>
          <Card>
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
               <div className="space-y-2">
                <Label htmlFor="description">Generated Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="The generated description will appear here..."
                  rows={8}
                  defaultValue={state?.description}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <GenerationButton />
              <Button variant="secondary">
                <Save className="mr-2 h-4 w-4" />
                Save Product
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </div>
  );
}
