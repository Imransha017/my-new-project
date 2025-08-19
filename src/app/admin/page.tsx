
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Landmark, ShoppingCart, Users, RefreshCw, Undo, XCircle, Hourglass, Calendar as CalendarIcon, CheckCircle, UserCheck, HandCoins, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order, Reseller, Withdrawal, CodRequest } from '@/lib/types';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Legend } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { DateRange } from "react-day-picker"
import { format, subDays, startOfDay, eachDayOfInterval, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


interface OrderChartData {
    date: string;
    Pending: number;
    Processing: number;
    Delivered: number;
    Returned: number;
    Cancelled: number;
}
interface FinancialChartData {
    date: string;
    Profit: number;
    Delivered: number;
    Cancelled: number;
}
interface WithdrawalChartData {
    date: string;
    Completed: number;
    Pending: number;
    Rejected: number;
}
interface AdminDashboardData {
    totalResellers: number;
    pendingResellers: number;
    totalOrders: number;
    totalProfit: number;
    totalWithdrawn: number;
    pendingWithdrawals: number;
    totalDeliveryBalance: number;
    pendingCodRequests: number;
    orderStatusCounts: {
        Pending: number;
        Processing: number;
        Delivered: number;
        Cancelled: number;
        Returned: number;
    };
    withdrawalStatusCounts: {
        pending: number;
        completed: number;
        rejected: number;
    };
    orderChartData: OrderChartData[];
    financialChartData: FinancialChartData[];
    withdrawalChartData: WithdrawalChartData[];
}

type ChartView = 'daily' | 'monthly';

async function getAdminDashboardData(dateRange: DateRange, view: ChartView): Promise<AdminDashboardData> {
    const [orderSnapshot, resellerSnapshot, withdrawalSnapshot, codRequestSnapshot] = await Promise.all([
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'resellers')),
        getDocs(collection(db, 'withdrawals')),
        getDocs(query(collection(db, 'cod_requests'), where('status', '==', 'pending')))
    ]);

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, orderDate: data.orderDate.toDate() } as Order;
    });
    
    const resellers = resellerSnapshot.docs.map(doc => doc.data() as Reseller);

    const withdrawals = withdrawalSnapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, requestDate: data.requestDate.toDate() } as Withdrawal;
    });

    const orderStatusCounts = { Pending: 0, Processing: 0, Delivered: 0, Cancelled: 0, Returned: 0 };
    orders.forEach(o => { orderStatusCounts[o.status]++; });

    const withdrawalStatusCounts = { pending: 0, completed: 0, rejected: 0 };
    withdrawals.forEach(w => { withdrawalStatusCounts[w.status]++; });

    const totalProfit = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.profit, 0);
    const totalWithdrawn = withdrawals.filter(w => w.status === 'completed').reduce((sum, w) => sum + w.amount, 0);
    const totalDeliveryBalance = orders.reduce((sum, o) => sum + o.courierCharge, 0);
    const pendingResellers = resellers.filter(r => r.status === 'pending').length;
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;


    const generateChartData = (items: (Order | Withdrawal)[], dateKey: 'orderDate' | 'requestDate') => {
        let dataByDate: Record<string, any> = {};

        if (view === 'daily') {
            const dateInterval = dateRange.from && dateRange.to
                ? eachDayOfInterval({ start: dateRange.from, end: dateRange.to })
                : Array.from({ length: 30 }, (_, i) => subDays(new Date(), i)).reverse();

            dateInterval.forEach(dt => {
                const dateStr = format(startOfDay(dt), 'yyyy-MM-dd');
                dataByDate[dateStr] = { Profit: 0, Delivered: 0, Cancelled: 0, Pending: 0, Processing: 0, Returned: 0, completed: 0, pending: 0, rejected: 0 };
            });

            items.forEach(item => {
                const itemDate = item[dateKey] as Date;
                if(itemDate) {
                    const dateStr = format(startOfDay(itemDate), 'yyyy-MM-dd');
                    if (dateStr in dataByDate) {
                        if ('profit' in item) { // It's an Order
                           if(item.status === 'Delivered') dataByDate[dateStr].Profit += item.profit;
                           dataByDate[dateStr][item.status] = (dataByDate[dateStr][item.status] || 0) + 1;
                        } else { // It's a Withdrawal
                            dataByDate[dateStr][item.status] = (dataByDate[dateStr][item.status] || 0) + item.amount;
                        }
                    }
                }
            });
             return Object.entries(dataByDate).map(([date, data]) => ({ date: format(new Date(date), 'MMM d'), ...data }));

        } else { // Monthly view
            const today = new Date();
            const last12MonthsInterval = eachMonthOfInterval({ start: subMonths(today, 11), end: today });
            
            last12MonthsInterval.forEach(dt => {
                const monthStr = format(startOfMonth(dt), 'yyyy-MM');
                dataByDate[monthStr] = { Profit: 0, Delivered: 0, Cancelled: 0, Pending: 0, Processing: 0, Returned: 0, completed: 0, pending: 0, rejected: 0 };
            });

            items.forEach(item => {
                const itemDate = item[dateKey] as Date;
                if(itemDate) {
                    const monthStr = format(startOfMonth(itemDate), 'yyyy-MM');
                    if (monthStr in dataByDate) {
                         if ('profit' in item) { // It's an Order
                           if(item.status === 'Delivered') dataByDate[monthStr].Profit += item.profit;
                           dataByDate[monthStr][item.status] = (dataByDate[monthStr][item.status] || 0) + 1;
                        } else { // It's a Withdrawal
                            dataByDate[monthStr][item.status] = (dataByDate[monthStr][item.status] || 0) + item.amount;
                        }
                    }
                }
            });
            return Object.entries(dataByDate).map(([date, data]) => ({ date: format(new Date(date), 'MMM yy'), ...data }));
        }
    };
    
    const chartData = generateChartData(orders, 'orderDate');
    const withdrawalData = generateChartData(withdrawals, 'requestDate');
    
    const financialChartData = chartData.map(d => ({
        date: d.date,
        Profit: d.Profit,
        Delivered: orders.filter(o => format(o.orderDate, view === 'daily' ? 'MMM d' : 'MMM yy') === d.date && o.status === 'Delivered').reduce((acc, o) => acc + o.totalAmount, 0),
        Cancelled: orders.filter(o => format(o.orderDate, view === 'daily' ? 'MMM d' : 'MMM yy') === d.date && o.status === 'Cancelled').reduce((acc, o) => acc + o.courierCharge, 0)
    }));

    const withdrawalChartData = withdrawalData.map(d => ({
        date: d.date,
        Completed: d.completed,
        Pending: d.pending,
        Rejected: d.rejected
    }));


    return {
        totalResellers: resellerSnapshot.size,
        pendingResellers,
        totalOrders: orders.length,
        totalProfit,
        totalWithdrawn,
        pendingWithdrawals,
        totalDeliveryBalance,
        pendingCodRequests: codRequestSnapshot.size,
        orderStatusCounts,
        withdrawalStatusCounts,
        orderChartData: chartData,
        financialChartData: financialChartData,
        withdrawalChartData: withdrawalChartData,
    };
}


const StatCard = ({ title, value, icon: Icon, className, description }: { title: string, value: string | number, icon: React.ElementType, className?: string, description?: string }) => (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
);

const chartConfig = {
  Profit: { label: "Profit", color: "hsl(var(--chart-1))" },
  Delivered: { label: "Delivered", color: "hsl(var(--chart-2))" },
  Cancelled: { label: "Cancelled", color: "hsl(var(--destructive))" },
} satisfies ChartConfig

const orderChartConfig = {
    Pending: { label: "Pending", color: "hsl(var(--chart-2))" },
    Processing: { label: "Processing", color: "hsl(var(--chart-3))" },
    Delivered: { label: "Delivered", color: "hsl(var(--chart-1))" },
    Returned: { label: "Returned", color: "hsl(var(--chart-5))" },
    Cancelled: { label: "Cancelled", color: "hsl(var(--destructive))" },
} satisfies ChartConfig

const withdrawalChartConfig = {
  Completed: { label: "Completed", color: "hsl(var(--chart-1))" },
  Pending: { label: "Pending", color: "hsl(var(--chart-2))" },
  Rejected: { label: "Rejected", color: "hsl(var(--destructive))" },
} satisfies ChartConfig

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<ChartView>('daily');
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });

  useEffect(() => {
    async function fetchData() {
        if (!date?.from || !date?.to) return;
        setLoading(true);
        const result = await getAdminDashboardData(date, chartView);
        setData(result);
        setLoading(false);
    }
    fetchData();
  }, [date, chartView]);

  if (loading || !data) {
    return <div className="p-8">Loading dashboard...</div>
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
         <div className="flex items-center gap-4">
            <Tabs defaultValue="daily" onValueChange={(value) => setChartView(value as ChartView)}>
                <TabsList>
                    <TabsTrigger value="daily">Daily</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>
            </Tabs>
            <Popover>
                <PopoverTrigger asChild>
                <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !date && "text-muted-foreground",
                     chartView === 'monthly' && 'opacity-50 cursor-not-allowed'
                    )}
                    disabled={chartView === 'monthly'}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                    date.to ? (
                        <>
                        {format(date.from, "LLL dd, y")} -{" "}
                        {format(date.to, "LLL dd, y")}
                        </>
                    ) : (
                        format(date.from, "LLL dd, y")
                    )
                    ) : (
                    <span>Pick a date</span>
                    )}
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                />
                </PopoverContent>
            </Popover>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Resellers" value={data.totalResellers} icon={Users} />
        <StatCard title="Pending Resellers" value={data.pendingResellers} icon={UserCheck} className={data.pendingResellers > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''} />
        <StatCard title="Total Orders" value={data.totalOrders} icon={ShoppingCart} />
        <StatCard title="Total Profit" value={`৳${data.totalProfit.toFixed(0)}`} icon={DollarSign} />
        <StatCard title="Total Withdrawn" value={`৳${data.totalWithdrawn.toFixed(0)}`} icon={Landmark} />
        <StatCard title="Pending Withdrawals" value={data.pendingWithdrawals} icon={HandCoins} className={data.pendingWithdrawals > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
        <StatCard title="Total Delivery Balance" value={`৳${data.totalDeliveryBalance.toFixed(0)}`} icon={Truck} />
        <StatCard title="Cash on Delivery Request" value={data.pendingCodRequests} icon={CheckCircle} className={data.pendingCodRequests > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Pending Orders" value={data.orderStatusCounts.Pending} icon={Hourglass} className={data.orderStatusCounts.Pending > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
        <StatCard title="Processing Orders" value={data.orderStatusCounts.Processing} icon={RefreshCw} />
        <StatCard title="Delivered Orders" value={data.orderStatusCounts.Delivered} icon={CheckCircle} />
        <StatCard title="Cancelled Orders" value={data.orderStatusCounts.Cancelled} icon={XCircle} />
        <StatCard title="Returned Orders" value={data.orderStatusCounts.Returned} icon={Undo} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Order Status Overview</CardTitle>
            <CardDescription>{chartView === 'daily' ? 'Last 30 days' : 'Last 12 months'} order status trends.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={orderChartConfig} className="h-[300px] w-full">
                <LineChart accessibilityLayer data={data.orderChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    {Object.keys(orderChartConfig).map(key => (
                         <Line key={key} dataKey={key} type="monotone" stroke={`var(--color-${key})`} strokeWidth={2} dot={false} />
                    ))}
                </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Financials (Revenue vs Profit)</CardTitle>
                 <CardDescription>{chartView === 'daily' ? 'Daily' : 'Monthly'} revenue from delivered orders vs profit.</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                  <LineChart accessibilityLayer data={data.financialChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                     <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `৳${value}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Line dataKey="Delivered" type="monotone" stroke="var(--color-Delivered)" strokeWidth={2} dot={false} />
                    <Line dataKey="Profit" type="monotone" stroke="var(--color-Profit)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Withdrawals</CardTitle>
                <CardDescription>{chartView === 'daily' ? 'Daily' : 'Monthly'} withdrawal amounts by status.</CardDescription>
              </CardHeader>
              <CardContent>
                 <ChartContainer config={withdrawalChartConfig} className="h-[300px] w-full">
                    <LineChart accessibilityLayer data={data.withdrawalChartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `৳${value}`} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Line dataKey="Completed" type="monotone" stroke="var(--color-Completed)" strokeWidth={2} dot={false} />
                        <Line dataKey="Pending" type="monotone" stroke="var(--color-Pending)" strokeWidth={2} dot={false} />
                        <Line dataKey="Rejected" type="monotone" stroke="var(--color-Rejected)" strokeWidth={2} dot={false} />
                    </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}

