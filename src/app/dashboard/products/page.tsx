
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

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, 'products');
  const q = query(productsCol, orderBy('name'));
  const productSnapshot = await getDocs(q);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

const categories = [
    {
        name: 'পুরুষদের পোশাক',
        value: 'men-clothing',
        subCategories: [
            { name: 'এমব্রো. পাঞ্জাবি', value: 'men-embro-punjabi' },
            { name: 'প্রিন্ট পাঞ্জাবি', value: 'men-print-punjabi' },
            { name: 'লং কম্বো', value: 'men-long-combo' },
            { name: 'শর্ট কম্বো', value: 'men-short-combo' },
            { name: 'স্টাইলিস শার্ট', value: 'men-stylish-shirt' },
            { name: 'পলো শার্ট', value: 'men-polo-shirt' },
            { name: 'টি-শার্ট', value: 'men-t-shirt' },
            { name: 'লং-স্লীভ টিশার্ট', value: 'men-long-sleeve-tshirt' },
            { name: 'ট্রাউজার', value: 'men-trouser' },
            { name: 'প্যান্ট', value: 'men-pant' },
            { name: 'জুতা', value: 'men-shoes' },
        ]
    },
    {
        name: 'নারীদের পোশাক',
        value: 'women-clothing',
        subCategories: [
            { name: 'রেডিমেড থ্রিপিস', value: 'women-readymade-3pc' },
            { name: 'আনস্টিচ থ্রিপিস', value: 'women-unstitched-3pc' },
            { name: 'গাউন & কুর্তি', value: 'women-gown-kurti' },
            { name: 'লেহেঙ্গা & পার্টি', value: 'women-lehenga-party' },
            { name: 'ওয়েস্টার্ন ড্রেস', value: 'women-western-dress' },
            { name: 'লেডিস টি-শার্ট', value: 'women-t-shirt' },
            { name: 'ইনার & নাইটি', value: 'women-inner-nighty' },
            { name: 'শাড়ি (হ্যান্ডপ্রিন্ট, ইন্ডিয়ান, তাঁতের)', value: 'women-saree' },
            { name: 'বোরকা', value: 'women-borka' },
            { name: 'হিজাব & নিকাব', value: 'women-hijab-niqab' },
            { name: 'সুন্নাতি ড্রেস', value: 'women-sunnati-dress' },
        ]
    },
    {
        name: 'শিশুদের পোশাক',
        value: 'kids-clothing',
        subCategories: [
            { name: 'বেবি ড্রেস', value: 'kids-baby-dress' },
            { name: 'বাচ্চা মেয়ে', value: 'kids-baby-girl' },
            { name: 'বেবি বোরখা', value: 'kids-baby-borka' },
            { name: 'বেবি ব্যাগ', value: 'kids-baby-bag' },
            { name: 'খেলনা & দোলনা', value: 'kids-toys-cradle' },
        ]
    },
    {
        name: 'কাপল কালেকশন',
        value: 'couple-collection',
        subCategories: [
            { name: 'কাপল শাড়ী', value: 'couple-saree' },
            { name: 'কাপল থ্রীপিস', value: 'couple-3pc' },
            { name: 'পাঞ্জাবি কম্বো', value: 'couple-punjabi-combo' },
            { name: 'শার্ট কম্বো', value: 'couple-shirt-combo' },
            { name: 'শাড়ী কম্বো', value: 'couple-saree-combo' },
        ]
    },
    {
        name: 'এক্সেসরিজ ও গ্যাজেটস',
        value: 'accessories-gadgets',
        subCategories: [
            { name: 'ঘড়ি', value: 'acc-watch' },
            { name: 'ঘড়ি কম্বো', value: 'acc-watch-combo' },
            { name: 'গিফট আইটেম', value: 'acc-gift-item' },
            { name: 'ব্যাগ (মেয়েদের, ছেলেদের)', value: 'acc-bag' },
            { name: 'ক্লিপ & ব্যান্ড', value: 'acc-clip-band' },
            { name: 'বিউটি কেয়ার', value: 'acc-beauty-care' },
            { name: 'ন্যাচারাল কেয়ার', value: 'acc-natural-care' },
            { name: 'ফ্যান', value: 'acc-fan' },
            { name: 'হেডফোন', value: 'acc-headphone' },
            { name: 'স্মার্ট-ওয়াচ', value: 'acc-smart-watch' },
            { name: 'পাওয়ার-ব্যাংক', value: 'acc-power-bank' },
            { name: 'ক্যামেরা', value: 'acc-camera' },
            { name: 'স্পিকার', value: 'acc-speaker' },
        ]
    },
    {
        name: 'হোম ডেকর',
        value: 'home-decor',
        subCategories: [
            { name: 'বেডশীট', value: 'decor-bedsheet' },
            { name: 'ডাইনিং শিট', value: 'decor-dining-sheet' },
            { name: 'পর্দা', value: 'decor-curtain' },
            { name: 'গৃহ সজ্জা', value: 'decor-home-decoration' },
        ]
    },
    {
        name: 'শীতকালীন পোশাক',
        value: 'winter-clothing',
        subCategories: [
            { name: 'জেন্টস হুডি', value: 'winter-gents-hoodie' },
            { name: 'জেন্টস জ্যাকেট', value: 'winter-gents-jacket' },
            { name: 'লেডিস হুডি', value: 'winter-ladies-hoodie' },
            { name: 'লেডিস জ্যাকেট', value: 'winter-ladies-jacket' },
            { name: 'সুয়েটার', value: 'winter-sweater' },
            { name: 'সুইটশার্ট', value: 'winter-sweatshirt' },
            { name: 'হুডি কম্বো', value: 'winter-hoodie-combo' },
            { name: 'বেবি উইন্টার', value: 'winter-baby-winter' },
        ]
    },
];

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
                    (product.id && product.id.toLowerCase().includes(lowercasedFilter)) ||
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
