
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Package, Users, ShoppingCart, CircleDollarSign } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import type { Order, Product, Reseller } from '@/lib/types';
import { format } from 'date-fns';
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function getDashboardData() {
    const productsCollection = collection(db, 'products');
    const resellersCollection = collection(db, 'resellers');
    const ordersCollection = collection(db, 'orders');

    const [productSnapshot, resellerSnapshot, orderSnapshot] = await Promise.all([
        getDocs(productsCollection),
        getDocs(resellersCollection),
        getDocs(query(ordersCollection, orderBy('orderDate', 'desc')))
    ]);

    const totalProducts = productSnapshot.size;
    const totalResellers = resellerSnapshot.size;
    const totalOrders = orderSnapshot.size;

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            id: doc.id,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
        } as Order;
    });
    
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
    
    const recentOrders = orders.slice(0, 5);

    return {
        totalProducts,
        totalResellers,
        totalOrders,
        totalRevenue,
        recentOrders
    };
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


export default async function AdminDashboardPage() {
  const { 
    totalProducts, 
    totalResellers,
    totalOrders,
    totalRevenue,
    recentOrders
  } = await getDashboardData();
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">Total products on platform</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Resellers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalResellers}</div>
            <p className="text-xs text-muted-foreground">Total registered resellers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳{totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">From all completed orders</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">Total orders placed</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>
            Here are the latest orders from your resellers.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Reseller</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer Name</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Profit</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}...</TableCell>
                  <TableCell>
                     <div className="font-medium">{order.resellerName}</div>
                  </TableCell>
                  <TableCell>{format(new Date(order.orderDate), 'PP')}</TableCell>
                  <TableCell>
                    <div className="font-medium">{order.customerName}</div>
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
          <div className="flex justify-end mt-4">
            <Button asChild variant="outline">
                <Link href="/admin/orders">View All Orders</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
