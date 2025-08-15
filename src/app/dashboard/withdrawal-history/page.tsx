
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, Timestamp, orderBy } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { Withdrawal } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

async function getResellerWithdrawals(resellerId: string): Promise<Withdrawal[]> {
    if (!resellerId) return [];
    
    const withdrawalsCol = collection(db, 'withdrawals');
    const q = query(
        withdrawalsCol, 
        where('resellerId', '==', resellerId),
        orderBy('requestDate', 'desc')
    );
    
    const withdrawalSnapshot = await getDocs(q);
    
    let withdrawalList = withdrawalSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data,
            requestDate: data.requestDate instanceof Timestamp ? data.requestDate.toDate() : new Date(),
            completionDate: data.completionDate instanceof Timestamp ? data.completionDate.toDate() : (data.completionDate ? new Date(data.completionDate) : undefined),
        } as Withdrawal;
    });

    return withdrawalList;
}

export default function WithdrawalHistoryPage() {
    const { user, loading: authLoading } = useAuth();
    const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchWithdrawals = async () => {
            if (!user) {
                 if(!authLoading) {
                    router.push('/login');
                 }
                return;
            }

            setLoading(true);
            try {
                const userWithdrawals = await getResellerWithdrawals(user.id);
                setWithdrawals(userWithdrawals);
            } catch (error) {
                console.error("Failed to fetch withdrawals:", error);
            } finally {
                setLoading(false);
            }
        };

        if (!authLoading) {
            fetchWithdrawals();
        }

    }, [user, authLoading, router]);

    const getStatusBadgeVariant = (status: Withdrawal['status']) => {
        switch (status) {
            case 'pending':
                return 'secondary';
            case 'completed':
                return 'default';
            case 'rejected':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    const getStatusBadgeClass = (status: Withdrawal['status']) => {
        switch (status) {
          case 'completed':
            return 'bg-green-100 text-green-800';
          case 'pending':
            return 'bg-yellow-100 text-yellow-800';
          default:
            return '';
        }
    };

    if (loading || authLoading) {
        return <div className="p-8">Loading withdrawal history...</div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">উইথড্রল হিস্টোরি</h1>
            <Card>
                <CardHeader>
                    <CardTitle>আপনার সকল উইথড্রল অনুরোধ</CardTitle>
                    <CardDescription>এখানে আপনার সকল টাকা উত্তোলনের অনুরোধের তালিকা দেখুন।</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>অনুরোধের তারিখ</TableHead>
                                <TableHead>পরিমাণ</TableHead>
                                <TableHead>পেমেন্ট মাধ্যম</TableHead>
                                <TableHead>পেমেন্ট বিবরণ</TableHead>
                                <TableHead>স্ট্যাটাস</TableHead>
                                <TableHead>সম্পন্ন হওয়ার তারিখ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {withdrawals.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24">
                                        আপনি এখনো কোনো টাকা উত্তোলনের অনুরোধ করেননি।
                                    </TableCell>
                                </TableRow>
                            ) : (
                                withdrawals.map((withdrawal) => (
                                    <TableRow key={withdrawal.id}>
                                        <TableCell>{format(new Date(withdrawal.requestDate), 'PPp')}</TableCell>
                                        <TableCell className="font-medium">৳{withdrawal.amount.toFixed(2)}</TableCell>
                                        <TableCell>{withdrawal.paymentMethod}</TableCell>
                                        <TableCell>
                                            {Object.entries(withdrawal.paymentDetails).map(([key, value]) => (
                                            <div key={key} className="text-xs">
                                                <span className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}: </span>
                                                {value}
                                            </div>
                                            ))}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(withdrawal.status)} className={getStatusBadgeClass(withdrawal.status)}>
                                                {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {withdrawal.completionDate ? format(new Date(withdrawal.completionDate), 'PPp') : 'N/A'}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
