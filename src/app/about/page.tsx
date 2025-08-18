
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingBag, HelpCircle, User, DollarSign, Package, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="w-full bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col justify-center space-y-6 py-12 md:py-24">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-primary font-headline">
                Emran Shop BD রিসেলার-প্লেস
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground">
                ৬৪ জেলার অনলাইন উদ্যোক্তার স্বপ্ন পূরণের পাশে আছে Emran Shop BD
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg">
                    <Link href="/signup">
                        JOIN NOW
                    </Link>
                  </Button>
              </div>
               <p className="text-lg font-semibold text-gray-800">
                কোন রকম পুঁজি বা ইনভেস্ট ছাড়াই বিজনেস করুন Emran Shop BD'র মাধ্যমে।
              </p>
            </div>
            <div className="relative h-full min-h-[300px] md:min-h-[500px]">
                <Image
                    src="https://i.postimg.cc/8P4Y7B36/businessman-holding-phone.png"
                    alt="Businessman showing app"
                    fill
                    className="object-contain object-bottom"
                    data-ai-hint="smiling businessman"
                />
            </div>
          </div>
        </div>
      </section>

      {/* What is Emran Shop BD Section */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
            <Card className="border-none shadow-none">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl md:text-3xl font-headline">
                        <HelpCircle className="h-8 w-8 text-primary" />
                        Emran Shop BD কি?
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-base md:text-lg text-muted-foreground">
                    <p>
                        Emran Shop BD একটি সম্পূর্ণ অটোমেটেড অনলাইন প্রোডাক্ট রিসেলিং বিজনেস এর সহযোগী প্লাটফর্ম।
                    </p>
                    <p>
                        আপনি অনলাইন বিজনেস করতে চান, কিন্তু ইনভেস্টমেন্ট, পণ্য সংগ্রহ, স্টক এবং ডেলিভারি সংক্রান্ত জটিলতার কারণে শুরু করতে পারছেন না? 
                        এই ক্ষেত্রে Emran Shop BD আপনাকে দিচ্ছে, আপনার নিজস্ব অনলাইন বিজনেসটি বিনা পুঁজিতে শুরু এবং পরিচালনা করার সকল ধরনের সাপোর্ট।
                    </p>
                </CardContent>
            </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
                 <h2 className="text-3xl md:text-4xl font-bold tracking-tighter text-primary font-headline">আমাদের সুবিধাসমূহ</h2>
                 <p className="max-w-2xl mx-auto mt-4 text-muted-foreground md:text-lg">
                    আমরা আপনাকে আপনার রিসেলিং যাত্রায় সফল হতে সাহায্য করার জন্য সেরা সরঞ্জাম এবং সহায়তা প্রদান করি।
                 </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center p-6 bg-white rounded-lg shadow-md">
                    <DollarSign className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">শূন্য বিনিয়োগ</h3>
                    <p className="text-muted-foreground">কোনো প্রাথমিক খরচ বা ইনভেন্টরি ছাড়াই আপনার ব্যবসা শুরু করুন।</p>
                </div>
                <div className="text-center p-6 bg-white rounded-lg shadow-md">
                    <Package className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">পণ্য এবং স্টক</h3>
                    <p className="text-muted-foreground">আমরাই পণ্যের স্টক এবং গুণগত মান নিশ্চিত করি, তাই আপনাকে চিন্তা করতে হবে না।</p>
                </div>
                 <div className="text-center p-6 bg-white rounded-lg shadow-md">
                    <Truck className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">ডেলিভারি ম্যানেজমেন্ট</h3>
                    <p className="text-muted-foreground">সারা দেশে দ্রুত এবং নির্ভরযোগ্য ডেলিভারি পরিষেবা আমরাই পরিচালনা করি।</p>
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
