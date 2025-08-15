

'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, Timestamp, updateDoc, doc } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import OrderActions from '@/components/admin/OrderActions';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Eye, MoreHorizontal, PlusCircle, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import OrderDetailsModal from '@/components/admin/OrderDetailsModal';
import { updateCustomerId } from './actions';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription } from '@/components/ui/alert-dialog';
import SendMessageModal from '@/components/admin/SendMessageModal';


async function getOrders(): Promise<Order[]> {
  const ordersCol = collection(db, 'orders');
  const q = query(ordersCol, orderBy('orderDate', 'desc'));
  const orderSnapshot = await getDocs(q);
  const orderList = orderSnapshot.docs.map(doc => {
    const data = doc.data();
    return { 
      ...data,
      id: doc.id, // Use the document ID from Firestore
      orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
    } as Order;
  });
  return orderList;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [messagingOrder, setMessagingOrder] = useState<Order | null>(null);
  const [showCustomerIdDialog, setShowCustomerIdDialog] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newCustomerId, setNewCustomerId] = useState('');
  const { toast } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    const orderList = await getOrders();
    setOrders(orderList);
    setFilteredOrders(orderList);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = orders.filter(order =>
      order.id.toLowerCase().includes(lowercasedFilter) ||
      order.resellerName.toLowerCase().includes(lowercasedFilter) ||
      order.customerName.toLowerCase().includes(lowercasedFilter) ||
      order.customerPhone.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredOrders(filtered);
  }, [searchTerm, orders]);

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status: newStatus });
        fetchOrders();
        toast({
            title: 'Success',
            description: `Order status updated to ${newStatus}.`,
        });
    } catch (error) {
        console.error("Error updating order status: ", error);
        toast({
            title: 'Error',
            description: 'Failed to update order status.',
            variant: 'destructive'
        });
    }
  };

  const handleOpenCustomerIdDialog = (order: Order) => {
    setEditingOrder(order);
    setNewCustomerId(order.customerId || '');
    setShowCustomerIdDialog(true);
  }

  const handleCustomerIdSubmit = async () => {
    if (!editingOrder || !newCustomerId) return;
    const result = await updateCustomerId(editingOrder.id, newCustomerId);
    if (result.success) {
        fetchOrders();
        toast({
            title: 'Success',
            description: 'Customer ID updated successfully.'
        });
    } else {
        toast({
            title: 'Error',
            description: result.message,
            variant: 'destructive'
        });
    }
    setShowCustomerIdDialog(false);
    setEditingOrder(null);
    setNewCustomerId('');
  }


  if (loading) {
    return <div className="p-8">Loading orders...</div>
  }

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


  return (
    <>
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2 font-headline">সকল অর্ডার</h1>
      <p className="text-muted-foreground mb-6">রিসেলারদের সকল অর্ডারের তালিকা এখানে দেখুন এবং পরিচালনা করুন।</p>
      
      <Card>
        <CardHeader>
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="অর্ডার সার্চ করুন..."
                className="pl-10 h-11"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>অর্ডার আইডি</TableHead>
                <TableHead>রিসেলার</TableHead>
                <TableHead>কাস্টমার আইডি</TableHead>
                <TableHead>তারিখ</TableHead>
                <TableHead>কাস্টমারের নাম</TableHead>
                <TableHead>মোট টাকা</TableHead>
                <TableHead>লাভ</TableHead>
                <TableHead>স্ট্যাটাস</TableHead>
                <TableHead>কার্যক্রম</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">{order.id}</TableCell>
                  <TableCell>
                     <div className="font-medium">{order.resellerName}</div>
                     <div className="text-sm text-muted-foreground">{order.resellerEmail}</div>
                     <div className="text-sm text-muted-foreground">{order.resellerPhone}</div>
                  </TableCell>
                   <TableCell>
                    {order.customerId ? (
                      <span className="font-mono text-xs">{order.customerId}</span>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => handleOpenCustomerIdDialog(order)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        ID যোগ করুন
                      </Button>
                    )}
                  </TableCell>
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
                  <TableCell className="flex items-center gap-2">
                     <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)}>
                        <Eye className="h-5 w-5" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                          <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'Pending')}>Pending</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'Processing')}>Processing</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'Delivered')}>Delivered</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'Cancelled')}>Cancelled</DropdownMenuItem>
                           <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'Returned')}>Returned</DropdownMenuItem>
                           <DropdownMenuSeparator />
                           <DropdownMenuItem onSelect={() => handleOpenCustomerIdDialog(order)}>Edit Customer ID</DropdownMenuItem>
                           <DropdownMenuItem onSelect={() => setMessagingOrder(order)}>
                              <MessageSquare className="mr-2 h-4 w-4" />
                              Send Message
                            </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <OrderActions orderId={order.id} onOrderDeleted={fetchOrders} />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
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
     <AlertDialog open={showCustomerIdDialog} onOpenChange={setShowCustomerIdDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Add/Edit Customer ID</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the customer ID for order #{editingOrder?.id.slice(0, 8)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input 
            value={newCustomerId}
            onChange={(e) => setNewCustomerId(e.target.value)}
            placeholder="Enter Customer ID"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCustomerIdSubmit}>Save</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {messagingOrder && (
        <SendMessageModal
            order={messagingOrder}
            isOpen={!!messagingOrder}
            onClose={() => setMessagingOrder(null)}
        />
      )}
    </>
  );
}
