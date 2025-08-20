
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import ProductActions from '@/components/admin/ProductActions';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categories } from '@/lib/category-data';

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, 'products');
  const q = query(productsCol, orderBy('name'));
  const productSnapshot = await getDocs(q);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');

  const fetchProducts = async () => {
    setLoading(true);
    try {
        const productList = await getProducts();
        setProducts(productList);
        setFilteredProducts(productList);
    } catch(e) {
        console.error("Failed to fetch products: ", e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);
  
  const subCategories = categories.find(c => c.value === selectedMainCategory)?.subCategories || [];

  useEffect(() => {
    let tempProducts = [...products];

    // Filter by main category
    if (selectedMainCategory !== 'all') {
        const mainCategory = categories.find(c => c.value === selectedMainCategory);
        if (mainCategory) {
            const subCategoryNames = mainCategory.subCategories.map(sc => sc.name);
            tempProducts = tempProducts.filter(p => subCategoryNames.includes(p.category));
        }
    }
    
    // Filter by sub category
    if (selectedSubCategory !== 'all') {
        tempProducts = tempProducts.filter(p => p.category === selectedSubCategory);
    }

    // Filter by search term
    if (searchTerm) {
        const lowercasedFilter = searchTerm.toLowerCase();
        tempProducts = tempProducts.filter(product =>
            product.name.toLowerCase().includes(lowercasedFilter) ||
            product.sku.toLowerCase().includes(lowercasedFilter)
        );
    }
    
    setFilteredProducts(tempProducts);

  }, [searchTerm, selectedMainCategory, selectedSubCategory, products]);
  
  const handleMainCategoryChange = (value: string) => {
    setSelectedMainCategory(value);
    setSelectedSubCategory('all'); // Reset sub-category when main changes
  }


  if (loading) {
    return <div className="p-8">Loading products...</div>
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">Products</h1>
          <p className="text-muted-foreground">Manage all products on the platform.</p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Product List</CardTitle>
          <div className="flex flex-col md:flex-row gap-4 mt-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by Name or SKU..."
                className="pl-10 h-11"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
             <Select onValueChange={handleMainCategoryChange} value={selectedMainCategory}>
                <SelectTrigger className="w-full md:w-[200px]">
                    <SelectValue placeholder="Select Main Category" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Main Categories</SelectItem>
                    {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select onValueChange={setSelectedSubCategory} value={selectedSubCategory} disabled={selectedMainCategory === 'all'}>
                <SelectTrigger className="w-full md:w-[200px]">
                    <SelectValue placeholder="Select Sub Category" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Sub Categories</SelectItem>
                    {subCategories.map((sub) => (
                         <SelectItem key={sub.value} value={sub.name}>{sub.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="w-[50px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <Image src={product.image || 'https://placehold.co/40x40.png'} alt={product.name} width={40} height={40} className="rounded-md" data-ai-hint="product photo"/>
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                   <TableCell>{product.sku}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.category}</Badge>
                  </TableCell>
                  <TableCell>৳{product.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <ProductActions productId={product.id} onProductDeleted={fetchProducts} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
