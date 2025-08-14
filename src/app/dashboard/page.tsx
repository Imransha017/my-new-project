
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Landmark } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order } from '@/lib/types';

async function getResellerDashboardData(resellerId: string) {
    if (!resellerId) {
        return {
            totalProfit: 0,
        };
    }

    const ordersCollection = collection(db, 'orders');

    const ordersQuery = query(
        ordersCollection, 
        where('resellerId', '==', resellerId),
        where('status', '==', 'Delivered')
    );

    const orderSnapshot = await getDocs(ordersQuery);
    
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
        } as Order;
    });

    const totalProfit = orders.reduce((acc, order) => acc + order.profit, 0);
    
    return {
        totalProfit,
    };
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState({
      totalProfit: 0,
      totalWithdrawals: 0, // This will be 0 for now
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
        getResellerDashboardData(user.id).then(data => {
            setDashboardData({
              totalProfit: data.totalProfit,
              totalWithdrawals: 0, // Placeholder value
            });
            setLoading(false);
        });
    } else if (!authLoading && !user) {
        setLoading(false);
    }
  }, [user, authLoading]);

  if (loading || authLoading) {
      return <div className="p-8">Loading dashboard...</div>
  }

  const { totalProfit, totalWithdrawals } = dashboardData;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2 font-headline">ড্যাশবোর্ড</h1>
      <p className="text-muted-foreground mb-6">আপনার রিসেলিং কার্যক্রমের সংক্ষিপ্ত বিবরণ।</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-green-100/50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium text-green-800">বর্তমান ব্যালেন্স</CardTitle>
            <DollarSign className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800">৳{totalProfit.toFixed(2)}</div>
            <p className="text-xs text-green-700">উত্তোলনের জন্য উপলব্ধ</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-100/30 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium text-purple-800">মোট উইথড্র</CardTitle>
            <Landmark className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-800">৳{totalWithdrawals.toFixed(2)}</div>
            <p className="text-xs text-purple-700">এখন পর্যন্ত সফল উত্তোলন</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
