'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
    const router = useRouter();

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full flex items-center justify-center">
            <Card className="w-full max-w-3xl">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
                        <Star className="h-6 w-6 text-yellow-500" />
                        শর্ত সমূহ
                        <Star className="h-6 w-6 text-yellow-500" />
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="border border-green-500 bg-green-50 p-4 rounded-md text-center text-green-800 font-semibold">
                        <p>রিটার্ন কমাতে কাস্টমারের নাম্বারে অবশ্যই কল করে অর্ডার কনফার্ম করবেন। নাম্বার বন্ধ বা কল রিসিভ করে না ইস্যু বেড়ে চলছে।</p>
                    </div>

                    <div className="space-y-3 text-gray-700 text-base">
                        <p><span className="font-bold text-red-600">১ &gt;</span> নতুন সেলারের ক্ষেত্রে প্রথম 5 টি অর্ডারের ডেলিভারি চার্জ অবশ্যই অগ্রিম প্রদান করিতে হবে।পাঁচটি ডেলিভারি চার্জ অগ্রিম দেওয়ার পরে আবেদন করে ক্যাশ অন ডেলিভারি একটিভ করতে পারবেন</p>
                        <p><span className="font-bold text-red-600">২ &gt;</span> ডেলিভারি ম্যান দাঁড়িয়ে থাকা অবস্থায় প্রোডাক্টটি চেক করে নিতে হবে, প্রোডাক্ট এর কোন ত্রুটি বের হলে তখনই রিটার্ন করতে বলবেন।</p>
                        <p><span className="font-bold text-red-600">৩ &gt;</span> ডেলিভারি ম্যান চলে যাওয়ার পর প্রোডাক্টটি রিটার্ন অথবা পরিবর্তন করে নিতে চাইলে অতিরিক্ত ডেলিভারি চার্জ প্রদান করতে হবে।</p>
                        <p><span className="font-bold text-red-600">৪ &gt;</span> নিচের উল্লেখিত ক্যাটেগরির প্রোডাক্টের জন্য অবশ্যই কাস্টমারের নিকট থেকে ডেলিভারি চার্জ অগ্রিম নিতে হবে এবং আমাদের পেমেন্ট করে অর্ডার প্রেস করতে হবেঃ (হেডফোন, স্মার্ট-ওয়াচ, পাওয়ার-ব্যাংক, ক্যামেরা, স্পিকার,)। কারণঃ এই প্রোডাক্ট গুলো রিটার্ন হলে কাভার নষ্ট হয়ে যায়। পরবর্তীতে বিক্রয় উপযুক্ত থাকে না। চেষ্টা করবেন যেন রিটার্ন না আসে।</p>
                    </div>

                    <div className="text-center font-bold text-lg">
                        <p>উপরোক্ত শর্তসমূহে রাজি থাকলে অর্ডার কনফার্ম করুন</p>
                    </div>

                    <div className="text-center text-red-600 font-bold text-lg my-4">
                        <p>পাঁচটি ডেলিভারি চার্জ অগ্রিম দিতে সক্ষম না হলে আপনি 300 টাকা পেমেন্ট করে ক্যাশ অন ডেলিভারি সার্ভিস একটিভ করতে পারেন</p>
                    </div>

                    <div className="flex justify-center">
                        <Button
                            className="bg-teal-500 hover:bg-teal-600 text-white text-lg px-8 py-6"
                            asChild
                        >
                          <Link href="/dashboard/order">
                            <Check className="mr-2 h-5 w-5" />
                            হ্যাঁ, রাজি আছি
                          </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
