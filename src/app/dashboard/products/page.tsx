
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import ProductCard from "@/components/products/ProductCard";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ChevronDown } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { categories } from '@/lib/category-data';

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, 'products');
  const q = query(productsCol, orderBy('name'));
  const productSnapshot = await getDocs(q);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

export default function DashboardProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('সকল বিভাগ');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            const productList = await getProducts();
            setProducts(productList);
            setFilteredProducts(productList);
            setLoading(false);
        };
        fetchProducts();
    }, []);
    
    useEffect(() => {
        let productsByCategory = products;

        if (selectedCategory !== 'সকল বিভাগ') {
             const allSubCategories = categories.flatMap(c => c.subCategories.map(sc => sc.name));
            const isSubCategory = allSubCategories.includes(selectedCategory);
            
            if (isSubCategory) {
                 productsByCategory = products.filter(p => p.category === selectedCategory);
            } else {
                 const mainCategory = categories.find(c => c.name === selectedCategory);
                 if (mainCategory) {
                    const subCategoryNames = mainCategory.subCategories.map(sc => sc.name);
                    productsByCategory = products.filter(p => subCategoryNames.includes(p.category));
                 }
            }
        }

        if (searchTerm) {
            const lowercasedFilter = searchTerm.toLowerCase();
            const searchedProducts = productsByCategory.filter(product => {
                return (
                    product.name.toLowerCase().includes(lowercasedFilter) ||
                    (product.sku && product.sku.toLowerCase().includes(lowercasedFilter)) ||
                    product.category.toLowerCase().includes(lowercasedFilter)
                );
            });
            setFilteredProducts(searchedProducts);
        } else {
            setFilteredProducts(productsByCategory);
        }
    }, [searchTerm, selectedCategory, products]);


    const handleSelectCategory = (categoryName: string) => {
        setSelectedCategory(categoryName);
        setCategoryOpen(false);
    };

    if (loading) {
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <p>Loading products...</p>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter font-headline">পণ্যসমূহ</h1>
                </div>
            </div>
            
            <div className="mb-6 bg-white p-4 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="পণ্যের নাম, SKU বা বিভাগ দিয়ে অনুসন্ধান করুন..." 
                            className="pl-10 h-11"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <Button 
                            variant="outline" 
                            className="w-full h-11 justify-between" 
                            onClick={() => setCategoryOpen(!categoryOpen)}
                        >
                            <span>{selectedCategory}</span>
                            <ChevronDown className={`h-4 w-4 transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
                        </Button>
                        {categoryOpen && (
                            <div className="absolute z-10 top-full mt-1 w-full bg-white border rounded-md shadow-lg max-h-96 overflow-y-auto">
                                <div className="p-2">
                                     <Button
                                        variant="ghost"
                                        className="w-full justify-start text-lg text-green-600 font-medium"
                                        onClick={() => handleSelectCategory('সকল বিভাগ')}
                                    >
                                        সকল বিভাগ
                                    </Button>
                                    {categories.map((cat) => (
                                        <Collapsible key={cat.value} className="w-full">
                                            <div className="flex items-center rounded-md hover:bg-gray-100">
                                                <Button variant="ghost" className="w-full text-left justify-start flex-grow text-lg text-green-600 font-medium" onClick={() => handleSelectCategory(cat.name)}>
                                                    {cat.name}
                                                </Button>
                                                <CollapsibleTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="p-2 h-auto w-auto mr-2">
                                                        <ChevronDown className="h-4 w-4" />
                                                    </Button>
                                                </CollapsibleTrigger>
                                            </div>
                                            <CollapsibleContent>
                                                <div className="pl-4 py-1 flex flex-col items-start">
                                                    {cat.subCategories.map((subCat) => (
                                                         <Button 
                                                            key={subCat.value} 
                                                            variant="ghost" 
                                                            className="w-full justify-start font-normal"
                                                            onClick={() => handleSelectCategory(subCat.name)}
                                                        >
                                                            {subCat.name}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </CollapsibleContent>
                                        </Collapsible>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    );
}
