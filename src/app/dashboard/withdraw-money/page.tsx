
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
import { Landmark, Loader2, Info, AlertTriangle } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import type { Order, Withdrawal, PlatformSettings } from '@/lib/types';
import React from 'react';
import Link from 'next/link';


async function getBalance(resellerId: string): Promise<number> {
    const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const ordersQuery = query(ordersCol, where('resellerId', '==', resellerId));
    const allWithdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));

    const [ordersSnapshot, allWithdrawalsSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(allWithdrawalsQuery),
    ]);

    const orders = ordersSnapshot.docs.map(doc => doc.data() as Order);

    let totalProfit = 0;
    let totalDeductions = 0;

    orders.forEach(order => {
        if (order.status === 'Delivered') {
            totalProfit += order.profit;
        } else if (order.status === 'Cancelled') {
            totalDeductions += order.courierCharge;
        }
    });

    const totalWithdrawn = allWithdrawalsSnapshot.docs.reduce((sum, doc) => {
        const withdrawal = doc.data() as Withdrawal;
        if (withdrawal.status === 'completed' || withdrawal.status === 'pending') {
            return sum + withdrawal.amount;
        }
        return sum;
    }, 0);

    return totalProfit - totalWithdrawn - totalDeductions;
}


function SubmitButton({disabled}: {disabled?: boolean}) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending || disabled} className="w-full">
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
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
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
        async function fetchData() {
            if(user) {
                setLoading(true);
                const settingsRef = doc(db, 'settings', 'platformConfig');
                const [newBalance, settingsSnap] = await Promise.all([
                    getBalance(user.id),
                    getDoc(settingsRef)
                ]);

                if (settingsSnap.exists()) {
                    setSettings(settingsSnap.data() as PlatformSettings);
                }
                setBalance(newBalance);
                setLoading(false);
            }
        }
        fetchData();
    }, [user, state]);

    if (authLoading || loading) {
        return <div className="p-8">Loading...</div>
    }

    if(!user) {
        return <div className="p-8">Please log in to view this page.</div>
    }

    const minWithdrawalAmount = settings?.minimumWithdrawalAmount || 300;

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
                           <p>১. সর্বনিম্ন {minWithdrawalAmount} টাকা উত্তোলন করা যাবে।</p>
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
                            {!user.paymentDetails ? (
                                <div className="border-l-4 border-yellow-500 bg-yellow-50 text-yellow-800 p-4 rounded-md flex items-center gap-4">
                                    <AlertTriangle className="h-6 w-6" />
                                    <div>
                                        <h3 className="font-bold">কোনো পেমেন্ট তথ্য পাওয়া যায়নি</h3>
                                        <p>টাকা উত্তোলনের আবেদন করার আগে অনুগ্রহ করে আপনার <Link href="/dashboard/profile" className="underline font-semibold">প্রোফাইল</Link> থেকে পেমেন্টের বিবরণ যোগ করুন।</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="amount">টাকার পরিমাণ (সর্বনিম্ন ৳{minWithdrawalAmount})</Label>
                                        <Input id="amount" name="amount" type="number" placeholder={minWithdrawalAmount.toString()} required/>
                                        {state?.issues?.amount && <p className="text-sm text-red-500">{state.issues.amount[0]}</p>}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="paymentMethod">পেমেন্ট মাধ্যম</Label>
                                            <Input id="paymentMethod" name="paymentMethod" value={user.paymentDetails.method} disabled />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="accountNumber">অ্যাকাউন্ট নম্বর</Label>
                                            <Input id="accountNumber" name="accountNumber" value={user.paymentDetails.number} disabled />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>অ্যাকাউন্টের ধরন</Label>
                                         <Input name="accountType" value={user.paymentDetails.type} disabled />
                                    </div>
                                </>
                            )}
                        </CardContent>
                        <CardFooter>
                            <SubmitButton disabled={!user.paymentDetails} />
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </div>
    )
}

    