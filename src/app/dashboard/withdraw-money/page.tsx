
'use client';

import { useState, useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useAuth } from '@/hooks/use-auth';
import { handleRequestWithdrawal } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Landmark, Loader2, Info } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import type { Order, Withdrawal } from '@/lib/types';
import React from 'react';


async function getBalance(resellerId: string): Promise<number> {
     const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const deliveredOrdersQuery = query(ordersCol, where('resellerId', '==', resellerId), where('status', '==', 'Delivered'));
    const allWithdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));
    
    const [deliveredOrdersSnapshot, allWithdrawalsSnapshot] = await Promise.all([
        getDocs(deliveredOrdersQuery),
        getDocs(allWithdrawalsQuery),
    ]);

    const totalProfit = deliveredOrdersSnapshot.docs.reduce((sum, doc) => sum + (doc.data() as Order).profit, 0);
    const totalWithdrawn = allWithdrawalsSnapshot.docs.reduce((sum, doc) => {
        const withdrawal = doc.data() as Withdrawal;
        if (withdrawal.status === 'completed' || withdrawal.status === 'pending') {
            return sum + withdrawal.amount;
        }
        return sum;
    }, 0);

    return totalProfit - totalWithdrawn;
}


function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    সাবমিট হচ্ছে...
                </>
            ) : (
                'টাকা উত্তোলনের আবেদন করুন'
            )}
        </Button>
    )
}


export default function WithdrawMoneyPage() {
    const { user, loading: authLoading } = useAuth();
    const [balance, setBalance] = useState(0);
    const [loadingBalance, setLoadingBalance] = useState(true);
    const { toast } = useToast();

    const action = handleRequestWithdrawal.bind(null, user!);
    const [state, formAction] = useActionState(action, { success: false, message: '' });

    useEffect(() => {
        if(state.message){
            toast({
                title: state.success ? 'সফল' : 'ত্রুটি',
                description: state.message,
                variant: state.success ? 'default' : 'destructive'
            })
        }
    }, [state, toast]);

    useEffect(() => {
        if(user) {
            setLoadingBalance(true);
            getBalance(user.id).then(newBalance => {
                setBalance(newBalance);
                setLoadingBalance(false);
            })
        }
    }, [user, state]);

    if (authLoading || loadingBalance) {
        return <div className="p-8">Loading...</div>
    }

    if(!user) {
        return <div className="p-8">Please log in to view this page.</div>
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">টাকা উত্তোলন</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                 <div className="lg:col-span-1">
                    <Card className="bg-primary text-primary-foreground h-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Landmark/>
                                বর্তমান ব্যালেন্স
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-4xl font-bold">৳{balance.toFixed(2)}</p>
                            <p className="text-sm opacity-80 mt-1">এই টাকা উত্তোলনের জন্য উপলব্ধ।</p>
                        </CardContent>
                    </Card>
                </div>
                 <div className="lg:col-span-2">
                     <Card className="border-blue-200 bg-blue-50 h-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-blue-800">
                                <Info className="h-5 w-5"/>
                                গুরুত্বপূর্ণ তথ্য
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-blue-900 space-y-2">
                           <p>১. সর্বনিম্ন ৩০০ টাকা উত্তোলন করা যাবে।</p>
                           <p>২. টাকা উত্তোলনের অনুরোধ পাঠানোর ২৪ ঘন্টার মধ্যে পেমেন্ট করা হবে।</p>
                           <p>৩. ভুল নম্বর দিলে টাকা না পেলে কর্তৃপক্ষ দায়ী থাকবে না।</p>
                           <p>৪. যেকোনো প্রয়োজনে সাপোর্টে যোগাযোগ করুন।</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
             <div className="grid grid-cols-1">
                 <form action={formAction}>
                    <Card>
                        <CardHeader>
                            <CardTitle>উত্তোলনের আবেদন ফর্ম</CardTitle>
                            <CardDescription>আপনার টাকা উত্তোলনের জন্য নিচের ফর্মটি পূরণ করুন।</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="amount">টাকার পরিমাণ (সর্বনিম্ন ৳300)</Label>
                                <Input id="amount" name="amount" type="number" placeholder="300" required/>
                                {state?.issues?.amount && <p className="text-sm text-red-500">{state.issues.amount[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="paymentMethod">পেমেন্ট মাধ্যম</Label>
                                <Select name="paymentMethod" required>
                                    <SelectTrigger id="paymentMethod">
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
                                <Label htmlFor="accountNumber">অ্যাকাউন্ট নম্বর</Label>
                                <Input id="accountNumber" name="accountNumber" placeholder="আপনার অ্যাকাউন্ট নম্বর দিন" required />
                                {state?.issues?.accountNumber && <p className="text-sm text-red-500">{state.issues.accountNumber[0]}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label>অ্যাকাউন্টের ধরন</Label>
                                <RadioGroup name="accountType" defaultValue="personal" className="flex gap-4">
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="personal" id="personal" />
                                        <Label htmlFor="personal">পার্সোনাল</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <SubmitButton />
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </div>
    )
}
