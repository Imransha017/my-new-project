
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-slate-50 py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
               <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold font-headline">Privacy Policy</CardTitle>
            <p className="text-muted-foreground">Last updated: August 18, 2024</p>
          </CardHeader>
          <CardContent className="space-y-8 text-lg text-muted-foreground">
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">ভূমিকা</h2>
              <p>
                Emran Shop BD-তে আপনাকে স্বাগতম। আমরা আপনার তথ্যের গোপনীয়তাকে সম্মান করি এবং এটি সুরক্ষিত রাখতে প্রতিশ্রুতিবদ্ধ। এই গোপনীয়তা নীতিটি ব্যাখ্যা করে যে আমরা কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার এবং শেয়ার করি যখন আপনি আমাদের ওয়েবসাইট ভিজিট করেন বা আমাদের পরিষেবা ব্যবহার করেন।
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">আমরা যে তথ্য সংগ্রহ করি</h2>
              <p>
                আমরা আপনার কাছ থেকে বিভিন্ন ধরনের তথ্য সংগ্রহ করতে পারি, যার মধ্যে রয়েছে:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>
                  <strong>ব্যক্তিগত শনাক্তকরণ তথ্য:</strong> নাম, ইমেল ঠিকানা, ফোন নম্বর, এবং পাসওয়ার্ড যখন আপনি একটি অ্যাকাউন্ট তৈরি করেন।
                </li>
                <li>
                  <strong>অর্ডারের তথ্য:</strong> আপনার গ্রাহকের নাম, ঠিকানা, ফোন নম্বর এবং আপনার অর্ডার করা পণ্যের বিবরণ।
                </li>
                <li>
                  <strong>পেমেন্টের তথ্য:</strong> টাকা উত্তোলনের জন্য আপনার পেমেন্ট অ্যাকাউন্টের বিবরণ (যেমন বিকাশ, নগদ, বা ব্যাংক অ্যাকাউন্ট)।
                </li>
                <li>
                  <strong>যোগাযোগের তথ্য:</strong> আপনি যখন আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করেন, তখন আমরা সেই তথ্য সংগ্রহ করি।
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">কীভাবে আমরা আপনার তথ্য ব্যবহার করি</h2>
               <p>
                আপনার তথ্য নিম্নলিখিত উদ্দেশ্যে ব্যবহার করা হয়:
              </p>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>আপনার অ্যাকাউন্ট তৈরি এবং পরিচালনা করতে।</li>
                <li>আপনার অর্ডার প্রসেস এবং ডেলিভারি সম্পন্ন করতে।</li>
                <li>আপনার লাভ এবং পেমেন্ট গণনা ও পরিশোধ করতে।</li>
                <li>আপনাকে পরিষেবা সম্পর্কিত বিজ্ঞপ্তি এবং আপডেট পাঠাতে।</li>
                <li>আমাদের পরিষেবা উন্নত করতে এবং ব্যবহারকারীর অভিজ্ঞতাকে ব্যক্তিগতকৃত করতে।</li>
                <li>প্রতারণা প্রতিরোধ এবং নিরাপত্তা নিশ্চিত করতে।</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">তথ্য শেয়ারিং</h2>
              <p>
                আমরা আপনার ব্যক্তিগত তথ্য কোনো তৃতীয় পক্ষের কাছে বিক্রি করি না। তবে, নিম্নলিখিত ক্ষেত্রে আমরা আপনার তথ্য শেয়ার করতে পারি:
              </p>
               <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>
                  <strong>কুরিয়ার পরিষেবা:</strong> আপনার অর্ডার ডেলিভারি সম্পন্ন করার জন্য আমরা আপনার গ্রাহকের ঠিকানা এবং ফোন নম্বর ডেলিভারি কোম্পানির সাথে শেয়ার করি।
                </li>
                <li>
                  <strong>আইনি প্রয়োজনে:</strong> যখন আইন দ্বারা আবশ্যক হয় বা কোনো আইনি প্রক্রিয়ার জবাবে আমাদের তথ্য প্রদান করতে হয়।
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">তথ্যের সুরক্ষা</h2>
              <p>
                আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে অত্যন্ত গুরুত্বপূর্ণ। আমরা আপনার তথ্যকে অননুমোদিত অ্যাক্সেস, পরিবর্তন বা প্রকাশ থেকে রক্ষা করার জন্য উপযুক্ত প্রযুক্তিগত এবং সাংগঠনিক ব্যবস্থা গ্রহণ করি।
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">আপনার অধিকার</h2>
              <p>
                আপনার ব্যক্তিগত তথ্য অ্যাক্সেস, সংশোধন বা মুছে ফেলার অধিকার আপনার রয়েছে। আপনি আপনার ড্যাশবোর্ডের প্রোফাইল বিভাগ থেকে কিছু তথ্য দেখতে এবং সম্পাদনা করতে পারেন। অন্য কোনো তথ্যের জন্য, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন।
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">নীতিমালার পরিবর্তন</h2>
              <p>
                আমরা সময়ে সময়ে এই গোপনীয়তা নীতি আপডেট করতে পারি। যেকোনো পরিবর্তনের ক্ষেত্রে, আমরা এই পৃষ্ঠায় নতুন নীতি পোস্ট করব এবং আপডেটের তারিখ পরিবর্তন করব।
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">যোগাযোগ</h2>
              <p>
                এই গোপনীয়তা নীতি সম্পর্কে আপনার কোনো প্রশ্ন বা উদ্বেগ থাকলে, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন।
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
