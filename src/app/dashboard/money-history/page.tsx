
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { Order, Withdrawal } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

type Transaction = {
    date: Date;
    description: string;
    amount: number;
    type: 'credit' | 'debit';
    status: string;
};

async function getMoneyHistory(resellerId: string): Promise<Transaction[]> {
    if (!resellerId) return [];
    
    const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const ordersQuery = query(ordersCol, where('resellerId', '==', resellerId));
    const withdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));

    const [orderSnapshot, withdrawalSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(withdrawalsQuery)
    ]);
    
    const transactions: Transaction[] = [];

    orderSnapshot.docs.forEach(doc => {
        const order = doc.data() as Order;
        const orderDate = order.orderDate instanceof Timestamp ? order.orderDate.toDate() : new Date(order.orderDate);
        if (order.status === 'Delivered') {
            transactions.push({
                date: orderDate,
                description: `Order #${doc.id.slice(0, 8)} profit`,
                amount: order.profit,
                type: 'credit',
                status: 'Completed'
            });
        } else if (order.status === 'Cancelled') {
             transactions.push({
                date: orderDate,
                description: `Order #${doc.id.slice(0, 8)} courier charge`,
                amount: -order.courierCharge,
                type: 'debit',
                status: 'Deducted'
            });
        }
    });

    withdrawalSnapshot.docs.forEach(doc => {
        const withdrawal = doc.data() as Withdrawal;
        const requestDate = withdrawal.requestDate instanceof Timestamp ? withdrawal.requestDate.toDate() : new Date(withdrawal.requestDate);
         transactions.push({
            date: requestDate,
            description: `Withdrawal request`,
            amount: -withdrawal.amount,
            type: 'debit',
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
            case 'delivered':
                return 'default';
            case 'pending':
                return 'secondary';
            case 'rejected':
            case 'deducted':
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
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">আর্থিক বিবরণী</h1>
            <Card>
                <CardHeader>
                    <CardTitle>লেনদেনের ইতিহাস</CardTitle>
                    <CardDescription>আপনার সকল আয়, খরচ এবং উত্তোলনের তালিকা।</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>তারিখ</TableHead>
                                <TableHead>বিবরণ</TableHead>
                                <TableHead>লেনদেনের ধরন</TableHead>
                                <TableHead>টাকার পরিমাণ</TableHead>
                                <TableHead>অবস্থা</TableHead>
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
                                        <TableCell>{transaction.description}</TableCell>
                                        <TableCell>
                                            <div className={`flex items-center gap-2 ${transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                                                {transaction.type === 'credit' ? <ArrowUpCircle className="h-5 w-5" /> : <ArrowDownCircle className="h-5 w-5" />}
                                                <span>{transaction.type === 'credit' ? 'আয়' : 'খরচ'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className={`font-semibold ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            ৳{Math.abs(transaction.amount).toFixed(2)}
                                        </TableCell>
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
