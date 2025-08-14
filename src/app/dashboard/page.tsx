
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShoppingBag, TrendingUp, Package, CircleDollarSign } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order } from '@/lib/types';

async function getResellerDashboardData(resellerId: string) {
    if (!resellerId) {
        return {
            totalRevenue: 0,
            totalProfit: 0,
            totalOrders: 0,
            totalProducts: 0,
        };
    }

    const ordersCollection = collection(db, 'orders');
    const productsCollection = collection(db, 'products');

    const ordersQuery = query(
        ordersCollection, 
        where('resellerId', '==', resellerId)
    );

    const [orderSnapshot, productSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(productsCollection)
    ]);
    
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
        } as Order;
    });

    const completedOrders = orders.filter(order => order.status === 'Delivered');

    const totalRevenue = completedOrders.reduce((acc, order) => acc + order.totalAmount, 0);
    const totalProfit = completedOrders.reduce((acc, order) => acc + order.profit, 0);
    const totalOrders = orders.length;
    const totalProducts = productSnapshot.size;
    
    return {
        totalRevenue,
        totalProfit,
        totalOrders,
        totalProducts,
    };
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState({
      totalRevenue: 0,
      totalProfit: 0,
      totalOrders: 0,
      totalProducts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
        getResellerDashboardData(user.id).then(data => {
            setDashboardData(data);
            setLoading(false);
        });
    } else if (!authLoading && !user) {
        setLoading(false);
    }
  }, [user, authLoading]);

  if (loading || authLoading) {
      return <div className="p-8">Loading dashboard...</div>
  }

  const { totalRevenue, totalProfit, totalOrders, totalProducts } = dashboardData;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Reseller Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳{totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">From completed orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳{totalProfit.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">From completed orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">Total orders you placed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">Products you can sell</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
