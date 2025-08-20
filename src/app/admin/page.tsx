
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Landmark, ShoppingCart, Users, RefreshCw, Undo, XCircle, Hourglass, Calendar as CalendarIcon, CheckCircle, UserCheck, HandCoins, Truck, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order, Reseller, Withdrawal, CodRequest, AdminDashboardData, ProblemTicket } from '@/lib/types';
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
import { format, subDays, startOfDay, eachDayOfInterval, startOfMonth, eachMonthOfInterval, subMonths, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


type ChartView = 'daily' | 'monthly';

async function getAdminDashboardData(dateRange: DateRange, view: ChartView): Promise<AdminDashboardData> {
    const [orderSnapshot, resellerSnapshot, withdrawalSnapshot, codRequestSnapshot, problemTicketSnapshot] = await Promise.all([
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'resellers')),
        getDocs(collection(db, 'withdrawals')),
        getDocs(query(collection(db, 'cod_requests'), where('status', '==', 'pending'))),
        getDocs(query(collection(db, 'problemTickets'), where('status', '==', 'Open'))),
    ]);

    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, orderDate: data.orderDate.toDate() } as Order;
    });
    
    const resellers = resellerSnapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, memberSince: data.memberSince } as Reseller;
    });

    const withdrawals = withdrawalSnapshot.docs.map(doc => {
        const data = doc.data();
        return { ...data, requestDate: data.requestDate.toDate() } as Withdrawal;
    });

    const orderStatusCounts = { Pending: 0, Processing: 0, Delivered: 0, Cancelled: 0, Returned: 0 };
    orders.forEach(o => { orderStatusCounts[o.status]++; });

    const deliveredOrders = orders.filter(o => o.status === 'Delivered');
    const totalSales = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    let totalProfit = 0;
    orders.forEach(order => {
        if (order.status === 'Delivered') {
            totalProfit += order.profit;
        } else if (order.status === 'Cancelled') {
            totalProfit -= order.courierCharge;
        }
    });
    
    const totalWithdrawn = withdrawals.filter(w => w.status === 'completed').reduce((sum, w) => sum + w.amount, 0);
    const totalDeliveryBalance = deliveredOrders.reduce((sum, o) => sum + o.courierCharge, 0);
    const pendingResellers = resellers.filter(r => r.status === 'pending').length;
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;

    const generateChartData = () => {
        let dataByDate: Record<string, any> = {};
        const interval = view === 'daily'
            ? (dateRange.from && dateRange.to ? eachDayOfInterval({ start: dateRange.from, end: dateRange.to }) : Array.from({ length: 30 }, (_, i) => subDays(new Date(), i)).reverse())
            : eachMonthOfInterval({ start: subMonths(new Date(), 11), end: new Date() });

        const dateFormat = view === 'daily' ? 'yyyy-MM-dd' : 'yyyy-MM';
        const outputDateFormat = view === 'daily' ? 'MMM d' : 'MMM yy';

        interval.forEach(dt => {
            const dateStr = format(view === 'daily' ? startOfDay(dt) : startOfMonth(dt), dateFormat);
            dataByDate[dateStr] = { Profit: 0, Withdrawn: 0, DeliveryBalance: 0, Pending: 0, Processing: 0, Delivered: 0, Returned: 0, Cancelled: 0, "New Resellers": 0, "New Orders": 0 };
        });

        orders.forEach(item => {
            const itemDate = item.orderDate as Date;
            if(itemDate) {
                const dateStr = format(startOfDay(itemDate), dateFormat);
                if (dateStr in dataByDate) {
                    if (item.status === 'Delivered') {
                        dataByDate[dateStr].Profit += item.profit;
                        dataByDate[dateStr].DeliveryBalance += item.courierCharge;
                    } else if (item.status === 'Cancelled') {
                        dataByDate[dateStr].Profit -= item.courierCharge;
                    }
                    dataByDate[dateStr][item.status] = (dataByDate[dateStr][item.status] || 0) + 1;
                    dataByDate[dateStr]["New Orders"] += 1;
                }
            }
        });
        
        withdrawals.forEach(item => {
             const itemDate = item.requestDate as Date;
             if(itemDate) {
                 const dateStr = format(startOfDay(itemDate), dateFormat);
                 if(dateStr in dataByDate && item.status === 'completed') {
                    dataByDate[dateStr].Withdrawn += item.amount;
                 }
             }
        });

         resellers.forEach(reseller => {
            const joinDate = reseller.memberSince ? parseISO(reseller.memberSince) : new Date();
            const dateStr = format(startOfDay(joinDate), dateFormat);
            if (dateStr in dataByDate) {
                dataByDate[dateStr]["New Resellers"] += 1;
            }
        });

        return Object.entries(dataByDate).map(([date, data]) => ({ date: format(new Date(date), outputDateFormat), ...data }));
    };
    
    const chartData = generateChartData();
    
    const financialChartData = chartData.map(d => ({
        date: d.date,
        "Total Orders": d["New Orders"],
        "Total Resellers": d["New Resellers"],
    }));

    const withdrawalChartData = chartData.map(d => ({
        date: d.date,
        Profit: d.Profit,
        Withdrawn: d.Withdrawn,
        DeliveryBalance: d.DeliveryBalance,
    }));


    return {
        totalResellers: resellerSnapshot.size,
        pendingResellers,
        totalOrders: orders.length,
        totalSales,
        totalProfit,
        totalWithdrawn,
        pendingWithdrawals,
        totalDeliveryBalance,
        pendingCodRequests: codRequestSnapshot.size,
        openProblemTickets: problemTicketSnapshot.size,
        orderStatusCounts,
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

const financialChartConfig = {
  "Total Orders": { label: "Total Orders", color: "hsl(var(--chart-2))" },
  "Total Resellers": { label: "Total Resellers", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig

const orderChartConfig = {
    Pending: { label: "Pending", color: "hsl(var(--chart-2))" },
    Processing: { label: "Processing", color: "hsl(var(--chart-3))" },
    Delivered: { label: "Delivered", color: "hsl(var(--chart-1))" },
    Returned: { label: "Returned", color: "hsl(var(--chart-5))" },
    Cancelled: { label: "Cancelled", color: "hsl(var(--destructive))" },
} satisfies ChartConfig

const withdrawalChartConfig = {
    Profit: { label: "Profit", color: "hsl(var(--chart-1))" },
    Withdrawn: { label: "Withdrawn", color: "hsl(var(--chart-2))" },
    DeliveryBalance: { label: "Delivery Balance", color: "hsl(var(--chart-4))" },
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
  
  const ChartHeader = ({ title, description }: { title: string, description: string }) => (
    <CardHeader>
        <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
            <div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Tabs defaultValue={chartView} onValueChange={(value) => setChartView(value as ChartView)} className="w-auto">
                    <TabsList className="h-9">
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
                                "w-[260px] h-9 justify-start text-left font-normal",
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
    </CardHeader>
  );


  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
      </div>
      
      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Resellers" value={data.totalResellers} icon={Users} />
        <StatCard title="Pending Resellers" value={data.pendingResellers} icon={UserCheck} className={data.pendingResellers > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''} />
        <StatCard title="Total Orders" value={data.totalOrders} icon={ShoppingCart} />
        <StatCard title="Total Sales" value={`৳${data.totalSales.toFixed(0)}`} icon={DollarSign} description="From delivered orders" />
        <StatCard title="Total Reseller Profit" value={`৳${data.totalProfit.toFixed(0)}`} icon={DollarSign} />
        <StatCard title="Total Withdrawn" value={`৳${data.totalWithdrawn.toFixed(0)}`} icon={Landmark} />
        <StatCard title="Pending Withdrawals" value={data.pendingWithdrawals} icon={HandCoins} className={data.pendingWithdrawals > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
        <StatCard title="Total Delivery Balance" value={`৳${data.totalDeliveryBalance.toFixed(0)}`} icon={Truck} description="From delivered orders" />
        <StatCard title="Cash on Delivery Request" value={data.pendingCodRequests} icon={CheckCircle} className={data.pendingCodRequests > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
        <StatCard title="Open Support Tickets" value={data.openProblemTickets} icon={MessageSquare} className={data.openProblemTickets > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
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
          <ChartHeader title="Order Status Overview" description={`${chartView === 'daily' ? 'Daily' : 'Monthly'} order status trends.`} />
          <CardContent>
            <ChartContainer config={orderChartConfig} className="h-[300px] w-full">
                <LineChart accessibilityLayer data={data.orderChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    {Object.keys(orderChartConfig).map(key => (
                         <Line key={key} dataKey={key} type="monotone" stroke={`var(--color-${key.replace(/\s/g, '')})`} strokeWidth={2} dot={false} />
                    ))}
                </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
            <ChartHeader title="Platform Growth (Orders vs Resellers)" description={`${chartView === 'daily' ? 'Daily' : 'Monthly'} new orders and new resellers.`} />
          <CardContent>
            <ChartContainer config={financialChartConfig} className="h-[300px] w-full">
              <LineChart accessibilityLayer data={data.financialChartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Line dataKey="Total Orders" type="monotone" stroke="var(--color-Total-Orders)" strokeWidth={2} dot={false} />
                <Line dataKey="Total Resellers" type="monotone" stroke="var(--color-Total-Resellers)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <ChartHeader title="Withdrawals" description={`${chartView === 'daily' ? 'Daily' : 'Monthly'} profit, withdrawals, and delivery balance.`} />
          <CardContent>
            <ChartContainer config={withdrawalChartConfig} className="h-[300px] w-full">
              <LineChart accessibilityLayer data={data.withdrawalChartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `৳${value}`} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Line dataKey="Profit" type="monotone" stroke="var(--color-Profit)" strokeWidth={2} dot={false} />
                <Line dataKey="Withdrawn" type="monotone" stroke="var(--color-Withdrawn)" strokeWidth={2} dot={false} />
                <Line dataKey="DeliveryBalance" type="monotone" stroke="var(--color-DeliveryBalance)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    

    
