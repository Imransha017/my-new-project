
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Landmark, ShoppingCart, Truck, List, RefreshCw, Undo, XCircle, Hourglass } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order } from '@/lib/types';

interface DashboardData {
    totalOrders: number;
    deliveredOrders: number;
    pendingOrders: number;
    processingOrders: number;
    returnedOrders: number;
    cancelledOrders: number;
    pendingWithdrawal: number;
    currentBalance: number;
    totalWithdrawal: number;
}

async function getResellerDashboardData(resellerId: string): Promise<DashboardData> {
    if (!resellerId) {
        return {
            totalOrders: 0,
            deliveredOrders: 0,
            pendingOrders: 0,
            processingOrders: 0,
            returnedOrders: 0,
            cancelledOrders: 0,
            pendingWithdrawal: 0,
            currentBalance: 0,
            totalWithdrawal: 0,
        };
    }

    const ordersCollection = collection(db, 'orders');
    const ordersQuery = query(ordersCollection, where('resellerId', '==', resellerId));
    const orderSnapshot = await getDocs(ordersQuery);
    
    const orders = orderSnapshot.docs.map(doc => doc.data() as Order);

    const deliveredOrdersList = orders.filter(order => order.status === 'Delivered');
    const currentBalance = deliveredOrdersList.reduce((acc, order) => acc + order.profit, 0);

    const dashboardData: DashboardData = {
        totalOrders: orders.length,
        deliveredOrders: deliveredOrdersList.length,
        pendingOrders: orders.filter(order => order.status === 'Pending').length,
        processingOrders: orders.filter(order => order.status === 'Processing').length,
        returnedOrders: orders.filter(order => order.status === 'Returned').length,
        cancelledOrders: orders.filter(order => order.status === 'Cancelled').length,
        pendingWithdrawal: 0, // Placeholder for now
        currentBalance: currentBalance, // Sum of profit from delivered orders
        totalWithdrawal: 0, // Placeholder for now
    };
    
    return dashboardData;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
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

  if (loading || authLoading || !dashboardData) {
      return <div className="p-8">Loading dashboard...</div>
  }

  const { 
      totalOrders, 
      deliveredOrders,
      pendingOrders,
      processingOrders,
      returnedOrders,
      cancelledOrders,
      pendingWithdrawal,
      currentBalance,
      totalWithdrawal
  } = dashboardData;

  const summaryCards = [
      { title: 'বর্তমান ব্যালেন্স', value: `৳${currentBalance.toFixed(2)}`, description: 'উত্তোলনের জন্য উপলব্ধ', icon: DollarSign, color: 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300' },
      { title: 'মোট উইথড্র', value: `৳${totalWithdrawal.toFixed(2)}`, description: 'এখন পর্যন্ত সফল উত্তোলন', icon: Landmark, color: 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300' },
  ];

  const statCards = [
      { title: 'মোট অর্ডার', value: totalOrders, icon: ShoppingCart },
      { title: 'ডেলিভারি হয়েছে', value: deliveredOrders, icon: Truck },
      { title: 'পেন্ডিং অর্ডার', value: pendingOrders, icon: List },
      { title: 'প্রসেসিং অর্ডার', value: processingOrders, icon: RefreshCw },
      { title: 'রিটার্ন অর্ডার', value: returnedOrders, icon: Undo },
      { title: 'ক্যানসেল অর্ডার', value: cancelledOrders, icon: XCircle },
      { title: 'উইথড্র পেন্ডিং', value: `৳${pendingWithdrawal.toFixed(2)}`, icon: Hourglass },
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2 font-headline">ড্যাশবোর্ড</h1>
      <p className="text-muted-foreground mb-6">আপনার রিসেলিং কার্যক্রমের সংক্ষিপ্ত বিবরণ।</p>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 mb-6">
        {summaryCards.map((card, index) => (
            <Card key={index} className={card.color}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div>
                        <CardTitle className="text-lg font-bold">{card.title}</CardTitle>
                        <p className="text-xs text-muted-foreground">{card.description}</p>
                    </div>
                    <card.icon className="h-6 w-6" />
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold">{card.value}</div>
                </CardContent>
            </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, index) => (
            <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                    <card.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{card.value}</div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
