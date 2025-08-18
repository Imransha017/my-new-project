
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Handshake, Target, TrendingUp, UserPlus, Bot, Rocket, ShieldCheck } from 'lucide-react';
import Image from 'next/image';

const features = [
  {
    icon: <UserPlus className="h-8 w-8 text-primary" />,
    title: 'নিবন্ধন করুন',
    description: 'আপনার বিবরণ দিয়ে একটি বিনামূল্যে রিসেলার অ্যাকাউন্টের জন্য সাইন আপ করুন।',
  },
  {
    icon: <Target className="h-8 w-8 text-primary" />,
    title: 'পণ্য নির্বাচন করুন',
    description: 'আমাদের পণ্যের ক্যাটালগ থেকে আপনি যে পণ্যগুলি বিক্রি করতে চান তা বেছে নিন।',
  },
  {
    icon: <TrendingUp className="h-8 w-8 text-primary" />,
    title: 'বিক্রি শুরু করুন',
    description: 'আপনার নেটওয়ার্কে পণ্যগুলি শেয়ার করুন এবং প্রতিটি বিক্রয়ে লাভ অর্জন করুন।',
  },
];

const whyChooseUsFeatures = [
    {
        icon: <Rocket className="h-8 w-8 text-primary" />,
        title: 'শূন্য বিনিয়োগ',
        description: 'কোনো প্রাথমিক খরচ বা ইনভেন্টরি ছাড়াই আপনার ব্যবসা শুরু করুন।',
    },
    {
        icon: <Bot className="h-8 w-8 text-primary" />,
        title: 'এআই মার্কেটিং টুল',
        description: 'পণ্যের বিবরণ এবং প্রচারমূলক উপকরণ তৈরি করতে আমাদের এআই টুল ব্যবহার করুন।',
    },
    {
        icon: <ShieldCheck className="h-8 w-8 text-primary" />,
        title: 'নিরাপদ পেমেন্ট',
        description: 'আপনার সমস্ত উপার্জনের জন্য সময়মত এবং নিরাপদ পেমেন্ট উপভোগ করুন।',
    },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="w-full py-20 md:py-32 bg-secondary/50">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-primary mb-4 font-headline">
                আপনার রিসেলিং ব্যবসা শুরু করুন Emran shop BD এর সাথে
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                বিনিয়োগ ছাড়াই আমাদের পণ্য বিক্রি করে লাভ করুন। আমরা আপনাকে সফল হতে সাহায্য করার জন্য সমস্ত সরঞ্জাম সরবরাহ করি।
              </p>
              <div className="flex flex-col gap-2 min-[400px]:flex-row mt-4">
                <Button asChild size="lg">
                  <Link href="/signup">এখনি শুরু করুন</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#how-it-works">কিভাবে কাজ করে জানুন</Link>
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Image 
                src="https://i.postimg.cc/j57mJsnJ/Screenshot-2025-08-18-085819.png"
                alt="Emran Shop BD Hero Image"
                width={500}
                height={500}
                className="rounded-lg object-cover"
                data-ai-hint="ecommerce marketing"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="w-full py-20 md:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">কিভাবে কাজ করে</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">তিনটি সহজ ধাপে শুরু করুন</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                আমাদের প্ল্যাটফর্মে একজন রিসেলার হিসাবে আপনার যাত্রা শুরু করা দ্রুত এবং সহজ।
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 mt-12">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardHeader>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="why-choose-us" className="w-full py-20 md:py-32 bg-secondary/50">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">সুবিধাসমূহ</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">কেন আমাদের বেছে নেবেন?</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                আমরা আপনাকে আপনার রিসেলিং ব্যবসায় সফল হতে সাহায্য করার জন্য সেরা সরঞ্জাম এবং সহায়তা প্রদান করি।
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 mt-12">
            {whyChooseUsFeatures.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardHeader>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
