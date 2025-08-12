

'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import ProductCard from "@/components/products/ProductCard";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Search } from 'lucide-react';

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, 'products');
  const q = query(productsCol, orderBy('name'));
  const productSnapshot = await getDocs(q);
  const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  return productList;
}

export default async function DashboardProductsPage() {
    const products = await getProducts();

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
                            placeholder="পণ্যের নাম বা SKU দিয়ে অনুসন্ধান করুন..." 
                            className="pl-10 h-11"
                        />
                    </div>
                    <div>
                        <Select>
                            <SelectTrigger className="h-11">
                                <SelectValue placeholder="সকল বিভাগ" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">সকল বিভাগ</SelectItem>
                                <SelectGroup>
                                    <SelectLabel>পুরুষদের পোশাক</SelectLabel>
                                    <SelectItem value="men-embro-punjabi">এমব্রো. পাঞ্জাবি</SelectItem>
                                    <SelectItem value="men-print-punjabi">প্রিন্ট পাঞ্জাবি</SelectItem>
                                    <SelectItem value="men-long-combo">লং কম্বো</SelectItem>
                                    <SelectItem value="men-short-combo">শর্ট কম্বো</SelectItem>
                                    <SelectItem value="men-stylish-shirt">স্টাইলিস শার্ট</SelectItem>
                                    <SelectItem value="men-polo-shirt">পলো শার্ট</SelectItem>
                                    <SelectItem value="men-t-shirt">টি-শার্ট</SelectItem>
                                    <SelectItem value="men-long-sleeve-tshirt">লং-স্লীভ টিশার্ট</SelectItem>
                                    <SelectItem value="men-trouser">ট্রাউজার</SelectItem>
                                    <SelectItem value="men-pant">প্যান্ট</SelectItem>
                                    <SelectItem value="men-shoes">জুতা</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>নারীদের পোশাক</SelectLabel>
                                    <SelectItem value="women-readymade-3pc">রেডিমেড থ্রিপিস</SelectItem>
                                    <SelectItem value="women-unstitched-3pc">আনস্টিচ থ্রিপিস</SelectItem>
                                    <SelectItem value="women-gown-kurti">গাউন & কুর্তি</SelectItem>
                                    <SelectItem value="women-lehenga-party">লেহেঙ্গা & পার্টি</SelectItem>
                                    <SelectItem value="women-western-dress">ওয়েস্টার্ন ড্রেস</SelectItem>
                                    <SelectItem value="women-t-shirt">লেডিস টি-শার্ট</SelectItem>
                                    <SelectItem value="women-inner-nighty">ইনার & নাইটি</SelectItem>
                                    <SelectItem value="women-saree">শাড়ি (হ্যান্ডপ্রিন্ট, ইন্ডিয়ান, তাঁতের)</SelectItem>
                                    <SelectItem value="women-borka">বোরকা</SelectItem>
                                    <SelectItem value="women-hijab-niqab">হিজাব & নিকাব</SelectItem>
                                    <SelectItem value="women-sunnati-dress">সুন্নাতি ড্রেস</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>শিশুদের পোশাক</SelectLabel>
                                    <SelectItem value="kids-baby-dress">বেবি ড্রেস</SelectItem>
                                    <SelectItem value="kids-baby-girl">বাচ্চা মেয়ে</SelectItem>
                                    <SelectItem value="kids-baby-borka">বেবি বোরখা</SelectItem>
                                    <SelectItem value="kids-baby-bag">বেবি ব্যাগ</SelectItem>
                                    <SelectItem value="kids-toys-cradle">খেলনা & দোলনা</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>কাপল কালেকশন</SelectLabel>
                                    <SelectItem value="couple-saree">কাপল শাড়ী</SelectItem>
                                    <SelectItem value="couple-3pc">কাপল থ্রীপিস</SelectItem>
                                    <SelectItem value="couple-punjabi-combo">পাঞ্জাবি কম্বো</SelectItem>
                                    <SelectItem value="couple-shirt-combo">শার্ট কম্বো</SelectItem>
                                    <SelectItem value="couple-saree-combo">শাড়ী কম্বো</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>এক্সেসরিজ ও গ্যাজেটস</SelectLabel>
                                    <SelectItem value="acc-watch">ঘড়ি</SelectItem>
                                    <SelectItem value="acc-watch-combo">ঘড়ি কম্বো</SelectItem>
                                    <SelectItem value="acc-gift-item">গিফট আইটেম</SelectItem>
                                    <SelectItem value="acc-bag">ব্যাগ (মেয়েদের, ছেলেদের)</SelectItem>
                                    <SelectItem value="acc-clip-band">ক্লিপ & ব্যান্ড</SelectItem>
                                    <SelectItem value="acc-beauty-care">বিউটি কেয়ার</SelectItem>
                                    <SelectItem value="acc-natural-care">ন্যাচারাল কেয়ার</SelectItem>
                                    <SelectItem value="acc-fan">ফ্যান</SelectItem>
                                    <SelectItem value="acc-headphone">হেডফোন</SelectItem>
                                    <SelectItem value="acc-smart-watch">স্মার্ট-ওয়াচ</SelectItem>
                                    <SelectItem value="acc-power-bank">পাওয়ার-ব্যাংক</SelectItem>
                                    <SelectItem value="acc-camera">ক্যামেরা</SelectItem>
                                    <SelectItem value="acc-speaker">স্পিকার</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>হোম ডেকর</SelectLabel>
                                    <SelectItem value="decor-bedsheet">বেডশীট</SelectItem>
                                    <SelectItem value="decor-dining-sheet">ডাইনিং শিট</SelectItem>
                                    <SelectItem value="decor-curtain">পর্দা</SelectItem>
                                    <SelectItem value="decor-home-decoration">গৃহ সজ্জা</SelectItem>
                                </SelectGroup>
                                <SelectGroup>
                                    <SelectLabel>শীতকালীন পোশাক</SelectLabel>
                                    <SelectItem value="winter-gents-hoodie">জেন্টস হুডি</SelectItem>
                                    <SelectItem value="winter-gents-jacket">জেন্টস জ্যাকেট</SelectItem>
                                    <SelectItem value="winter-ladies-hoodie">লেডিস হুডি</SelectItem>
                                    <SelectItem value="winter-ladies-jacket">লেডিস জ্যাকেট</SelectItem>
                                    <SelectItem value="winter-sweater">সুয়েটার</SelectItem>
                                    <SelectItem value="winter-sweatshirt">সুইটশার্ট</SelectItem>
                                    <SelectItem value="winter-hoodie-combo">হুডি কম্বো</SelectItem>
                                    <SelectItem value="winter-baby-winter">বেবি উইন্টার</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    );
}
