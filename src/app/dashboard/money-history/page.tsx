
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { Withdrawal } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

type Transaction = {
    date: Date;
    amount: number;
    method: string;
    accountNumber: string;
    status: string;
};

async function getMoneyHistory(resellerId: string): Promise<Transaction[]> {
    if (!resellerId) return [];
    
    const withdrawalsCol = collection(db, 'withdrawals');
    const withdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));

    const withdrawalSnapshot = await getDocs(withdrawalsQuery);
    
    const transactions: Transaction[] = [];

    withdrawalSnapshot.docs.forEach(doc => {
        const withdrawal = doc.data() as Withdrawal;
        const requestDate = withdrawal.requestDate instanceof Timestamp ? withdrawal.requestDate.toDate() : new Date(withdrawal.requestDate);
         transactions.push({
            date: requestDate,
            amount: withdrawal.amount,
            method: withdrawal.paymentMethod,
            accountNumber: withdrawal.paymentDetails.number,
            status: withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)
        });
    });

    return transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export default function MoneyHistoryPage() {
    const { user, loading: authLoading } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (authLoading) {
            return; 
        }
        if (!user) {
            router.push('/login');
            return;
        }

        const fetchHistory = async () => {
            setLoading(true);
            try {
                const history = await getMoneyHistory(user.id);
                setTransactions(history);
            } catch (error) {
                console.error("Failed to fetch money history:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [user, authLoading, router]);

    if (loading || authLoading) {
        return <div className="p-8">Loading money history...</div>;
    }

    const getStatusBadgeVariant = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed':
                return 'default';
            case 'pending':
                return 'secondary';
            case 'rejected':
                return 'destructive';
            default:
                return 'outline';
        }
    };
     const getStatusBadgeClass = (status: string) => {
        switch (status.toLowerCase()) {
          case 'completed':
            return 'bg-green-100 text-green-800';
          case 'pending':
            return 'bg-yellow-100 text-yellow-800';
          default:
            return '';
        }
      };

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">লেনদেনের ইতিহাস</h1>
            <Card>
                <CardHeader>
                    <CardTitle>আপনার সকল উত্তোলনের অনুরোধ</CardTitle>
                    <CardDescription>আপনার সকল টাকা উত্তোলনের অনুরোধ এবং সেগুলোর অবস্থা এখানে দেখুন।</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>তারিখ</TableHead>
                                <TableHead>পরিমাণ</TableHead>
                                <TableHead>মাধ্যম</TableHead>
                                <TableHead>অ্যাকাউন্ট নম্বর</TableHead>
                                <TableHead>স্ট্যাটাস</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        কোনো লেনদেন পাওয়া যায়নি।
                                    </TableCell>
                                </TableRow>
                            ) : (
                                transactions.map((transaction, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{format(transaction.date, 'PPp')}</TableCell>
                                        <TableCell className="font-semibold text-red-600">
                                            ৳{transaction.amount.toFixed(2)}
                                        </TableCell>
                                        <TableCell>{transaction.method}</TableCell>
                                        <TableCell>{transaction.accountNumber}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(transaction.status)} className={getStatusBadgeClass(transaction.status)}>
                                                {transaction.status}
                                            </Badge>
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
