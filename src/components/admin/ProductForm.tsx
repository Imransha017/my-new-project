
'use client';

import { useFormStatus } from 'react-dom';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Save } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categories } from '@/lib/category-data';
import { useState } from 'react';


function SaveButton({ isEdit }: { isEdit: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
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

export default function ProductForm({ product, formAction }: { product?: Product, formAction: (payload: FormData) => void }) {
  const isEdit = !!product;

  const findParentCategory = (subCategoryName?: string) => {
    if (!subCategoryName) return '';
    const parent = categories.find(cat => cat.subCategories.some(sub => sub.name === subCategoryName));
    return parent?.value || '';
  };
  
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>(findParentCategory(product?.category));
  
  const subCategories = categories.find(cat => cat.value === selectedMainCategory)?.subCategories || [];

  return (
    <div className="max-w-2xl mx-auto">
       <form action={formAction} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Product' : 'Product Details'}</CardTitle>
            <CardDescription>{isEdit ? 'Update the details for the product.' : 'Enter the main details for the product.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input id="product-name" name="name" placeholder="e.g., Premium Wireless Headphones" defaultValue={product?.name} required/>
            </div>
             <div className="space-y-2">
                <Label htmlFor="image">Image URLs (one per line)</Label>
                <Textarea 
                    id="image" 
                    name="image" 
                    placeholder="https://example.com/image1.png&#10;https://example.com/image2.png" 
                    defaultValue={product?.image?.join('\n')} 
                    required 
                    rows={4}
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input id="price" name="price" type="number" placeholder="129.99" step="0.01" defaultValue={product?.price} required/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" name="sku" placeholder="SKU-12345" defaultValue={product?.sku} required/>
                </div>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="main-category">Main Category</Label>
                    <Select onValueChange={setSelectedMainCategory} defaultValue={selectedMainCategory}>
                        <SelectTrigger id="main-category">
                            <SelectValue placeholder="Select a main category" />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((category) => (
                                <SelectItem key={category.value} value={category.value}>
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="category">Sub-Category</Label>
                    <Select name="category" defaultValue={product?.category} required disabled={!selectedMainCategory}>
                        <SelectTrigger id="category">
                            <SelectValue placeholder="Select a sub-category" />
                        </SelectTrigger>
                        <SelectContent>
                            {subCategories.map((subCategory) => (
                                <SelectItem key={subCategory.value} value={subCategory.name}>
                                    {subCategory.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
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
                required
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
