
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const ordersCol = collection(db, 'orders');
        const q = query(ordersCol, where('resellerId', '==', user.id), orderBy('orderDate', 'desc'));
        const orderSnapshot = await getDocs(q);
        const orderList = orderSnapshot.docs.map(doc => {
          const data = doc.data();
          return { 
            id: doc.id, 
            ...data,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
          } as Order;
        });
        setOrders(orderList);
      } catch (error) {
        console.error("Error fetching orders: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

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

  if (loading) {
    return <div className="p-8">Loading your orders...</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2 font-headline">আমার অর্ডারসমূহ</h1>
      <p className="text-muted-foreground mb-6">আপনার সকল অর্ডারের তালিকা এবং অবস্থা নিচে দেখুন।</p>
      
      <Card>
        <CardContent className="mt-6">
          {orders.length === 0 ? (
            <div className="text-center py-12">
                <p className="text-lg text-muted-foreground">আপনার কোনো অর্ডার পাওয়া যায়নি।</p>
            </div>
          ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>অর্ডার আইডি</TableHead>
                    <TableHead>তারিখ</TableHead>
                    <TableHead>কাস্টমারের নাম</TableHead>
                    <TableHead>মোট টাকা</TableHead>
                    <TableHead>লাভ</TableHead>
                    <TableHead>স্ট্যাটাস</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {orders.map((order) => (
                    <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">{order.id}</TableCell>
                    <TableCell>{format(new Date(order.orderDate), 'PP')}</TableCell>
                    <TableCell>
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-sm text-muted-foreground">{order.customerPhone}</div>
                    </TableCell>
                    <TableCell>৳{order.totalAmount.toFixed(0)}</TableCell>
                    <TableCell className="text-green-600">৳{order.profit.toFixed(0)}</TableCell>
                    <TableCell>
                        <Badge variant={getStatusBadgeVariant(order.status)} className={getStatusBadgeClass(order.status)}>
                        {order.status}
                        </Badge>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
