
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SupportCenterPage() {
    const { toast } = useToast();
    const whatsappNumber = '01759968476';

    const handleCopy = () => {
        navigator.clipboard.writeText(whatsappNumber);
        toast({
            title: 'নম্বর কপি হয়েছে!',
            description: 'WhatsApp নম্বরটি আপনার ক্লিপবোর্ডে কপি করা হয়েছে।',
        });
    };

    const handleWhatsAppRedirect = () => {
        window.open(`https://wa.me/${whatsappNumber.replace(/\s+/g, '')}`, '_blank');
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center bg-slate-50 min-h-full">
            <Card className="w-full max-w-lg">
                <CardHeader className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <MessageSquare className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold font-headline">ব্যক্তিগত যোগাযোগ</CardTitle>
                    <CardDescription>
                        যেকোনো জরুরি প্রয়োজনে বা সরাসরি কথা বলতে আমাদের সাথে WhatsApp-এ যোগাযোগ করুন।
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <p className="text-center text-muted-foreground">যোগাযোগের জন্য নিচের নম্বরটি ব্যবহার করুন:</p>
                        <div className="flex items-center space-x-2">
                            <Input 
                                type="text" 
                                value={whatsappNumber} 
                                readOnly 
                                className="text-lg font-mono text-center"
                            />
                            <Button variant="outline" size="icon" onClick={handleCopy}>
                                <Copy className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                    <div className="text-center">
                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleWhatsAppRedirect}>
                             WhatsApp এ যোগাযোগ করুন
                        </Button>
                    </div>
                     <div className="text-center text-sm text-muted-foreground bg-secondary p-3 rounded-md">
                        <p>অনুগ্রহ করে আপনার রিসেলার আইডি বা রেজিস্টার্ড মোবাইল নম্বর উল্লেখ করে মেসেজ দিন, যাতে আমরা আপনাকে দ্রুত সাপোর্ট দিতে পারি।</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
