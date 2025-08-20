
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { handleCodActivationRequest } from './actions';
import { Loader2, Truck, CheckCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { PlatformSettings, CodRequest } from '@/lib/types';


function SubmitButton({ disabled }: { disabled?: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending || disabled} className="w-full">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    সাবমিট হচ্ছে...
                </>
            ) : (
                'পেমেন্ট কনফার্ম করুন'
            )}
        </Button>
    )
}

export default function ActivateCodPage() {
    const { user, loading } = useAuth();
    const { toast } = useToast();
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [loadingData, setLoadingData] = useState(true);

    const action = handleCodActivationRequest.bind(null, user!);
    const [state, formAction] = useActionState(action, { success: false, message: '' });

    const fetchData = async () => {
        if (!user) return;
        setLoadingData(true);
        try {
            const settingsDoc = await getDoc(doc(db, 'settings', 'platformConfig'));
            if (settingsDoc.exists()) {
                setSettings(settingsDoc.data() as PlatformSettings);
            }
        } catch (error) {
            console.error("Failed to fetch data for COD page:", error);
            toast({
                title: 'Error',
                description: 'Could not load page data. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setLoadingData(false);
        }
    }

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    useEffect(() => {
        if (state.message) {
            toast({
                title: state.success ? 'সফল' : 'ত্রুটি',
                description: state.message,
                variant: state.success ? 'default' : 'destructive',
            });
            if (state.success) {
                // After a successful submission, you might want to refetch data
                // if there was a history section or some state to update.
                // Since there isn't one now, this can be empty or used for other side effects.
            }
        }
    }, [state, toast]);
    

    if (loading || loadingData) {
        return <div className="p-8">Loading...</div>;
    }
    
    if (!user) {
         return <div className="p-8">Please log in to view this page.</div>;
    }

    if (user.cashOnDeliveryActive) {
        return (
             <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center">
                <Alert className="max-w-md border-green-500 bg-green-50 text-green-800">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <AlertTitle className="font-bold">সফল!</AlertTitle>
                    <AlertDescription>
                       আপনার অ্যাকাউন্টে ক্যাশ অন ডেলিভারি সার্ভিস ইতিমধ্যে চালু আছে।
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    const codFee = settings?.codActivationFee || 300;
    const paymentNumber = settings?.paymentNumber || '01759968476';

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center gap-8">
            <div className="w-full max-w-xl">
                 <form action={formAction}>
                    <Card>
                        <CardHeader className="text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
                                <Truck className="h-8 w-8 text-primary" />
                            </div>
                            <CardTitle className="text-2xl font-bold">ক্যাশ অন ডেলিভারি চালু করুন</CardTitle>
                            <CardDescription>
                                {codFee} টাকা পেমেন্ট করে আপনার ক্যাশ অন ডেলিভারি সার্ভিসটি চালু করুন।
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-center bg-secondary p-4 rounded-md">
                                <p className="font-semibold text-green-600">{paymentNumber} নাম্বারে নগদ/বিকাশ/রকেট-এ টাকা পেমেন্ট করুন</p>
                                <p className="text-2xl font-bold text-red-500 my-2">৳{codFee}</p>
                                <p className="text-sm text-muted-foreground">অনুগ্রহ করে নিচের পেমেন্ট তথ্য পূরণ করে আপনার পেমেন্ট নিশ্চিত করুন।</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="payment-method">পেমেন্ট মাধ্যম</Label>
                                <Select name="paymentMethod" required>
                                    <SelectTrigger id="payment-method">
                                        <SelectValue placeholder="একটি মাধ্যম নির্বাচন করুন" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Bkash">বিকাশ</SelectItem>
                                        <SelectItem value="Nagad">নগদ</SelectItem>
                                        <SelectItem value="Rocket">রকেট</SelectItem>
                                    </SelectContent>
                                </Select>
                                {state?.issues?.paymentMethod && <p className="text-sm text-red-500">{state.issues.paymentMethod[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="transactionId">ট্রানজেকশন আইডি</Label>
                                <Input id="transactionId" name="transactionId" placeholder="আপনার ট্রানজেকশন আইডি লিখুন" required />
                                {state?.issues?.transactionId && <p className="text-sm text-red-500">{state.issues.transactionId[0]}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="paymentNumber">পেমেন্ট নাম্বার</Label>
                                <Input id="paymentNumber" name="paymentNumber" placeholder="যে নাম্বার থেকে পেমেন্ট করেছেন" required />
                                 {state?.issues?.paymentNumber && <p className="text-sm text-red-500">{state.issues.paymentNumber[0]}</p>}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <SubmitButton disabled={!!user.cashOnDeliveryActive} />
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </div>
    );
}
