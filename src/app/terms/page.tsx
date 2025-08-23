
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function TermsAndConditionsPage() {
  return (
    <div className="bg-slate-50 py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
               <FileText className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold font-headline">Terms and Conditions</CardTitle>
            <p className="text-muted-foreground">Last updated: August 18, 2024</p>
          </CardHeader>
          <CardContent className="space-y-8 text-lg text-muted-foreground">
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">১. ভূমিকা</h2>
              <p>
                Emran Shop BD ("আমরা", "আমাদের") তে আপনাকে স্বাগতম। আমাদের পরিষেবাগুলো ব্যবহারের আগে অনুগ্রহ করে এই শর্তাবলী মনোযোগ দিয়ে পড়ুন। আমাদের প্ল্যাটফর্ম ব্যবহার করে, আপনি এই শর্তাবলী মেনে চলতে সম্মত হচ্ছেন।
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">২. অ্যাকাউন্ট রেজিস্ট্রেশন</h2>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>আপনাকে অবশ্যই সঠিক এবং সম্পূর্ণ তথ্য দিয়ে একটি রিসেলার অ্যাকাউন্ট তৈরি করতে হবে।</li>
                <li>আপনার অ্যাকাউন্টের নিরাপত্তা এবং পাসওয়ার্ডের গোপনীয়তা রক্ষার জন্য আপনি সম্পূর্ণরূপে দায়ী।</li>
                <li>প্রতিটি ব্যবহারকারী শুধুমাত্র একটি অ্যাকাউন্ট নিবন্ধন করতে পারবেন।</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৩. রিসেলারের দায়িত্ব</h2>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>রিসেলাররা আমাদের প্ল্যাটফর্ম থেকে পণ্য নির্বাচন করে নিজেদের নেটওয়ার্কে প্রচার ও বিক্রি করবেন।</li>
                <li>অর্ডার কনফার্ম করার আগে গ্রাহকের কাছ থেকে সঠিক ঠিকানা ও ফোন নম্বর সংগ্রহ করা রিসেলারের দায়িত্ব।</li>
                <li>প্রোডাক্টের বিবরণ সঠিকভাবে গ্রাহকের কাছে উপস্থাপন করতে হবে।</li>
              </ul>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৪. অর্ডার ও ডেলিভারি</h2>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>অর্ডার পাওয়ার পর, রিসেলার আমাদের অ্যাপ বা ওয়েবসাইটের মাধ্যমে অর্ডারটি জমা দেবেন।</li>
                <li>আমরা আপনার শপের নামে পণ্যটি গ্রাহকের কাছে পৌঁছে দেব।</li>
                <li>ডেলিভারি চার্জ ঢাকার মধ্যে এবং ঢাকার বাইরে ভিন্ন হতে পারে, যা অর্ডার করার সময় উল্লেখ করা হবে।</li>
                <li>ডেলিভারি সম্পন্ন হওয়ার পর আপনার লাভ আপনার অ্যাকাউন্টে জমা হবে।</li>
              </ul>
            </section>

             <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৫. পেমেন্ট ও লাভ</h2>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>পণ্য ডেলিভারি হওয়ার পর আপনার লাভ অ্যাকাউন্টে যোগ করা হবে।</li>
                <li>নির্দিষ্ট পরিমাণ টাকা জমা হওয়ার পর আপনি টাকা উত্তোলনের জন্য আবেদন করতে পারবেন।</li>
                <li>পেমেন্ট আপনার প্রদান করা বিকাশ/নগদ/ব্যাংক অ্যাকাউন্টে পাঠানো হবে। ভুল তথ্যের জন্য কর্তৃপক্ষ দায়ী থাকবে না।</li>
              </ul>
            </section>

             <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৬. রিটার্ন ও রিফান্ড নীতি</h2>
              <ul className="list-disc list-inside space-y-2 mt-2 pl-4">
                <li>ডেলিভারি ম্যানের সামনে পণ্য চেক করে কোনো ত্রুটি থাকলে তা সঙ্গে সঙ্গে রিটার্ন করা যাবে।</li>
                <li>ডেলিভারি ম্যান চলে আসার পর পণ্য রিটার্ন করতে হলে অতিরিক্ত ডেলিভারি চার্জ প্রযোজ্য হবে।</li>
                <li>কিছু নির্দিষ্ট ক্যাটাগরির পণ্যের জন্য রিটার্ন নীতি ভিন্ন হতে পারে, যা পণ্যের বিবরণে উল্লেখ থাকবে।</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৭. নিষিদ্ধ কার্যকলাপ</h2>
              <p>
                আপনি আমাদের প্ল্যাটফর্ম কোনো অবৈধ বা অননুমোদিত উদ্দেশ্যে ব্যবহার করতে পারবেন না। কোনো ধরনের প্রতারণামূলক কার্যকলাপ প্রমাণিত হলে আপনার অ্যাকাউন্ট স্থায়ীভাবে বন্ধ করে দেওয়া হবে।
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">৮. শর্তাবলী পরিবর্তন</h2>
              <p>
                Emran Shop BD যেকোনো সময় এই শর্তাবলী পরিবর্তন করার অধিকার রাখে। পরিবর্তিত শর্তাবলী ওয়েবসাইটে পোস্ট করার সাথে সাথে কার্যকর হবে।
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3 text-primary">যোগাযোগ</h2>
              <p>
                এই শর্তাবলী সম্পর্কে আপনার কোনো প্রশ্ন থাকলে, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন।
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
