
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const howToDoBusiness = [
    'আমাদের মাধ্যমে আপনি পাবেন দেশের বাছাইকৃত সাপ্লাইয়ারদের, সর্বনিম্ন পাইকারি মূল্যে কোয়ালিটি সম্পন্ন সকল ধরণের প্রোডাক্ট।',
    'যেগুলো আপনি ২০০ থেকে ৫০০ টাকা প্রফিট করে অনলাইনে সেল করতে পারবেন।',
    'কাস্টমারের কাছ থেকে অর্ডার পাওয়ার পর, আমাদের অ্যাপস এর মধ্যে অর্ডারটি কনফার্ম করে দিবেন।',
    'অর্ডারটি আপনার শপ/পেজ এর নামে, আমাদের দক্ষ টিম এর মাধ্যমে, আপনার কাস্টমারের হাতে প্রডাক্টি পাঠিয়ে দেওয়া হবে কুরিয়ার যোগে।',
    'প্রোডাক্ট ডেলিভারি হওয়ার সাথে সাথেই আপনার প্রফিট এর টাকা আপনার বিকাশ/নগদ/রকেট অথবা ব্যাংক একাউন্টে পাঠিয়ে দেওয়া হবে।',
    'আপনার সেলস এবং প্রফিট এর দৈনিক, মাসিক এবং বাৎসরিক সকল রিপোর্ট দেখতে পারবেন অ্যাপস এর মাধ্যমে।',
];

const whyChooseUs = [
    'আমরা বাংলাদেশ ইকমার্স নীতিমালার অধীনে নিবন্ধিত একটি নির্ভরযোগ্য ও বিশ্বস্ত প্রতিষ্ঠান।',
    'আমরা প্রোডাক্ট এর কোয়ালিটি এবং প্রাইস যাচাই করে নিজস্ব স্টকে সংরক্ষণ করে থাকি, যার কারণে আপনি পাবেন সর্বনিম্ন প্রাইস এবং কোয়ালিটি সম্পন্ন প্রোডাক্টের নিশ্চয়তা।',
    'দ্রুত প্রোডাক্ট ডেলিভারি, কারণ আমাদের নিজস্ব স্টক। প্রতিদিনের অর্ডার প্রতিদিন বুকিং দেওয়া হয়। ঢাকার মধ্যে ২৪ ঘন্টা, ঢাকার বাহিরে ৪৮ ঘন্টা।',
    'অ্যাপস এর মধ্যে সরাসরি কুরিয়ারের পার্সেল ট্র্যাকিং লিংক দেয়া থাকে। আপনার অর্ডার টি ডেলিভারি হয়েছে কি না, আপডেট দেখতে পারবেন।',
    'আপনার প্রতিদিনের প্রফিটের টাকা প্রতিদিন পেয়ে যাবেন আপনার বিকাশ/নগদ/রকেট অথবা ব্যাংক একাউন্টে।',
    'আমাদের প্রোডাক্ট নিয়ে নিজেই গ্রুপ এর অ্যাডমিন হয়ে সেল করতে পারবেন। কারণ আমাদের প্রাইস অনেক কম।',
    'আমাদের অ্যাপস টা সম্পূর্ণ বাংলায় এবং সহজ ব্যবহার যোগ্য। ফেইসবুক পোস্ট এর মতো আমাদের অ্যাপস এ প্রোডাক্ট গুলো গুছিয়ে পোস্ট করা থাকে, যেখান থেকে সহজেই প্রোডাক্ট এর বর্ণনা এবং ছবি গুলো ডাউনলোড করে পোস্ট করতে পারবেন।',
    'এছাড়াও ডিজিটাল মার্কেটিং করে কিভাবে আপনার বিজনেসের সেল বৃদ্ধি করতে পারেন, সে বিষয়েও সমস্ত গাইডলাইন এবং ট্রিপস পাবেন আমাদের থেকে সম্পূর্ণ ফ্রি তে।',
];

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="w-full bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 items-center text-center">
            <div className="flex flex-col justify-center items-center space-y-6 py-12 md:py-24">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-primary font-headline">
                Emran Shop BD রিসেলার-প্লেস
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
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
          </div>
        </div>
      </section>

      {/* What is Emran Shop BD Section */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
            <Card className="border-none shadow-none">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl md:text-3xl font-headline text-primary">
                        <HelpCircle className="h-8 w-8" />
                        Emran Shop BD কি?
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-lg text-muted-foreground">
                        Emran Shop BD একটি সম্পূর্ণ অটোমেটেড অনলাইন প্রোডাক্ট রিসেলিং বিজনেস এর সহযোগী প্লাটফর্ম।
                    </p>
                     <p className="text-lg text-muted-foreground">
                       আপনি অনলাইন বিজনেস করতে চান, কিন্তু ইনভেস্টমেন্ট, পণ্য সংগ্রহ, স্টক এবং ডেলিভারি সংক্রান্ত জটিলতার কারণে শুরু করতে পারছেন না?
                    </p>
                    <p className="text-lg text-muted-foreground">
                        এই ক্ষেত্রে Emran Shop BD আপনাকে দিচ্ছে, আপনার নিজস্ব অনলাইন বিজনেসটি বিনা পুঁজিতে শুরু এবং পরিচালনা করার সকল ধরনের সাপোর্ট।
                    </p>
                </CardContent>
            </Card>
        </div>
      </section>

      {/* How to do business Section */}
      <section className="w-full py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
            <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl md:text-3xl font-headline text-primary">
                        <HelpCircle className="h-8 w-8" />
                        কি ভাবে বিজনেস টি করবেন?
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-lg text-muted-foreground">
                        আমাদের প্লাটফর্ম এর মাধ্যমে বিজনেস টি শুরু করতে, আপনার কোনো প্রকার ফি বা ইনভেস্টমেন্ট এর প্রয়োজন নেই। শুধুমাত্র রেজিস্ট্রেশন সম্পন্ন করে নিম্নোক্ত প্রসেস গুলো অনুসরণ করে হয়ে উঠুন একজন সফল উদ্যোক্তা।
                    </p>
                    <ul className="space-y-3">
                        {howToDoBusiness.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                                <span className="text-base text-muted-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
            <Card className="border-none shadow-none">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl md:text-3xl font-headline text-primary">
                         <HelpCircle className="h-8 w-8" />
                        কেন আমাদের মাধ্যমে বিজনেস টি করবেন?
                    </CardTitle>
                </CardHeader>
                <CardContent>
                     <ul className="space-y-3">
                        {whyChooseUs.map((item, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                                <span className="text-base text-muted-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
      </section>

       {/* Call to Action Section */}
      <section className="w-full py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-primary mb-4">
                আপনি যদি অনলাইনে বিজনেস করে ভালো প্রফিট অর্জন করতে চান, তাহলে Emran Shop BD হতে পারে আপনার জন্য একটি নির্ভরযোগ্য প্রতিষ্ঠান।
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
               আমাদের প্লাটফর্মে রেজিস্ট্রেশন করে শুরু করে দিন আপনার অনলাইন বিজনেস এবং হয়ে উঠুন সফল উদ্যোক্তা।
            </p>
            <Button asChild size="lg">
                <Link href="/signup">
                    এখনি রেজিস্ট্রেশন করুন
                </Link>
            </Button>
        </div>
      </section>
    </div>
  );
}
