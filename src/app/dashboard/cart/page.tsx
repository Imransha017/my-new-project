
'use client';

import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ArrowLeft, ArrowRight } from 'lucide-react';

export default function CartPage() {
    const { items, removeItem, total } = useCart();

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
            <h1 className="text-3xl font-bold tracking-tighter font-headline mb-6">কার্ট লিস্ট</h1>
            
            <Card>
                <CardContent className="p-6">
                    {items.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-lg text-muted-foreground mb-4">আপনার কার্ট খালি।</p>
                            <Button asChild>
                                <Link href="/dashboard/products">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    পণ্য দেখতে যান
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {items.map(item => (
                                <div key={`${item.id}-${item.size}`} className="flex items-center justify-between gap-4 border-b pb-4 last:border-b-0">
                                    <div className="flex items-center gap-4">
                                        <div className="relative h-16 w-16 rounded-md overflow-hidden border">
                                            <Image src={item.image} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{item.name}</p>
                                            <p className="text-sm text-muted-foreground">পরিমাণ: {item.quantity} x ৳{item.price.toFixed(0)}</p>
                                            <p className="text-sm text-muted-foreground">সাইজ: {item.size}</p>
                                            <p className="text-sm font-medium">মোট টাকা: ৳{(item.quantity * item.price).toFixed(0)}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.id, item.size)}>
                                        <Trash2 className="h-5 w-5 text-red-500" />
                                    </Button>
                                </div>
                            ))}

                            <div className="text-right">
                                <p className="text-lg font-semibold">সর্বমোট পণ্যের দাম: <span className="text-primary">৳{total.toFixed(0)}</span></p>
                            </div>

                            <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-md text-sm">
                                আপনি যদি একসাথে একাধিক প্রোডাক্ট একসাথে অর্ডার করতে চান তাহলে কাঙ্ক্ষিত প্রোডাক্ট আবার অর্ডার তালিকায় যুক্ত করুন।
                            </div>

                            <div className="flex justify-between items-center mt-6">
                                <Button variant="outline" asChild>
                                    <Link href="/dashboard/products">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        আরও পণ্য দেখুন
                                    </Link>
                                </Button>
                                <Button className="bg-green-600 hover:bg-green-700" asChild>
                                    <Link href="/dashboard/checkout">
                                        অর্ডার করুন
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
