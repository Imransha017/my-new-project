
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilePage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">প্রোফাইল</h1>
        <Card>
            <CardHeader>
                <CardTitle>আমার প্রোফাইল</CardTitle>
            </CardHeader>
            <CardContent>
                <p>আপনার প্রোফাইল তথ্য এখানে দেখানো হবে।</p>
            </CardContent>
        </Card>
    </div>
  );
}
