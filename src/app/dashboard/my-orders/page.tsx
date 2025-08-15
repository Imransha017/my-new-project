
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, Timestamp, orderBy, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import OrderDetailsModal from '@/components/reseller/OrderDetailsModal';

async function getResellerOrders(resellerId: string): Promise<Order[]> {
    if (!resellerId) return [];
    
    const ordersCol = collection(db, 'orders');
    const q = query(ordersCol, where('resellerId', '==', resellerId));
    
    const orderSnapshot = await getDocs(q);
    
    let orderList = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
        } as Order;
    });

    orderList.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

    return orderList;
}

export default function MyOrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const router = useRouter();

    const fetchOrders = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const userOrders = await getResellerOrders(user.id);
            setOrders(userOrders);
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading && user) {
            fetchOrders();
        } else if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    const handleOpenDetails = async (order: Order) => {
        setSelectedOrder(order);
        if (order.hasUnreadResellerMessage) {
            try {
                await updateDoc(doc(db, 'orders', order.id), {
                    hasUnreadResellerMessage: false
                });
                fetchOrders();
            } catch (error) {
                console.error("Error updating unread message status:", error);
            }
        }
    };


    const getStatusBadgeVariant = (status: Order['status']) => {
        switch (status) {
            case 'Pending':
                return 'secondary';
            case 'Processing':
                return 'default';
            case 'Delivered':
                return 'default';
            case 'Cancelled':
                return 'destructive';
            case 'Returned':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    const getStatusBadgeClass = (status: Order['status']) => {
        switch (status) {
          case 'Delivered':
            return 'bg-green-100 text-green-800';
          case 'Processing':
            return 'bg-blue-100 text-blue-800';
          default:
            return '';
        }
      };


    if (loading || authLoading) {
        return <div className="p-8">Loading order history...</div>;
    }

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8">
                <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">অর্ডার হিস্টরি</h1>
                <Card>
                    <CardHeader>
                        <CardTitle>আমার অর্ডার</CardTitle>
                        <CardDescription>আপনার সকল অর্ডারের তালিকা এখানে দেখুন।</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>অর্ডার আইডি</TableHead>
                                    <TableHead>কাস্টমার আইডি</TableHead>
                                    <TableHead>তারিখ</TableHead>
                                    <TableHead>কাস্টমারের নাম</TableHead>
                                    <TableHead>মোট টাকা</TableHead>
                                    <TableHead>লাভ</TableHead>
                                    <TableHead>স্ট্যাটাস</TableHead>
                                    <TableHead>বিস্তারিত</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center h-24">
                                            আপনি এখনো কোনো অর্ডার করেননি।
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    orders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-mono text-xs">{order.id.slice(0,8)}</TableCell>
                                            <TableCell className="font-mono text-xs">{order.customerId || 'N/A'}</TableCell>
                                            <TableCell>{format(new Date(order.orderDate), 'PP')}</TableCell>
                                            <TableCell>{order.customerName}</TableCell>
                                            <TableCell>৳{order.totalAmount.toFixed(0)}</TableCell>
                                            <TableCell className="text-green-600">৳{order.profit.toFixed(0)}</TableCell>
                                            <TableCell>
                                                <Badge variant={getStatusBadgeVariant(order.status)} className={getStatusBadgeClass(order.status)}>
                                                    {order.status === 'Pending' ? 'বিচারাধীন' : order.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenDetails(order)}>
                                                     {order.hasUnreadResellerMessage ? (
                                                        <MessageSquare className="h-5 w-5 text-blue-500" />
                                                     ) : (
                                                        <Eye className="h-5 w-5" />
                                                     )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            {selectedOrder && (
                <OrderDetailsModal 
                    order={selectedOrder} 
                    isOpen={!!selectedOrder}
                    onClose={() => setSelectedOrder(null)} 
                />
            )}
        </>
    );
}
