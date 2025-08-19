
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, UserPlus, ShoppingCart, List, RefreshCw, Undo, XCircle, Truck, DollarSign, BarChart, Landmark, Hourglass, CheckCircle, Ticket, Calendar as CalendarIcon } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import type { Order, Reseller, Withdrawal, SupportTicket } from '@/lib/types';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Legend } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { DateRange } from "react-day-picker";
import { format, subDays, startOfDay, eachDayOfInterval, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";


interface StatData {
    totalResellers: number;
    pendingResellers: number;
    totalOrders: number;
    pendingOrders: number;
    processingOrders: number;
    deliveredOrders: number;
    returnedOrders: number;
    cancelledOrders: number;
    totalDeliveredAmount: number;
    totalCancelCharge: number;
    totalProfit: number;
    totalWithdrawalCount: number;
    totalWithdrawalAmount: number;
    pendingWithdrawalCount: number;
    completedWithdrawalCount: number;
    openSupportTickets: number;
}
interface OrderChartData {
    date: string;
    Orders: number;
    Pending: number;
    Processing: number;
    Delivered: number;
    Returned: number;
    Cancelled: number;
}
interface WithdrawalChartData {
    date: string;
    totalAmount: number;
    completed: number;
    pending: number;
}
interface FinancialChartData {
    date: string;
    profit: number;
    deliveredAmount: number;
    cancelCharge: number;
}
interface DashboardData {
    stats: StatData;
    orderChartData: OrderChartData[];
    withdrawalChartData: WithdrawalChartData[];
    financialChartData: FinancialChartData[];
}

type ChartView = 'daily' | 'monthly';

async function getDashboardData(dateRange: DateRange, view: ChartView): Promise<DashboardData> {
    const resellersCollection = collection(db, 'resellers');
    const ordersCollection = collection(db, 'orders');
    const withdrawalsCollection = collection(db, 'withdrawals');
    const ticketsCollection = collection(db, 'support_tickets');

    const [resellerSnapshot, orderSnapshot, withdrawalSnapshot, ticketSnapshot] = await Promise.all([
        getDocs(resellersCollection),
        getDocs(query(ordersCollection)),
        getDocs(query(withdrawalsCollection)),
        getDocs(query(ticketsCollection, where('status', '==', 'open'))),
    ]);

    const resellers = resellerSnapshot.docs.map(doc => doc.data() as Omit<Reseller, 'id'>);
    const orders = orderSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            id: doc.id,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(),
        } as Order;
    });

    const withdrawals = withdrawalSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            id: doc.id,
            requestDate: data.requestDate instanceof Timestamp ? data.requestDate.toDate() : new Date(),
        } as Withdrawal;
    });

    const deliveredOrdersList = orders.filter(o => o.status === 'Delivered');
    const cancelledOrReturnedOrders = orders.filter(o => o.status === 'Cancelled' || o.status === 'Returned');

    const completedWithdrawals = withdrawals.filter(w => w.status === 'completed');
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');

    const stats: StatData = {
        totalResellers: resellers.length,
        pendingResellers: resellers.filter(r => r.status === 'pending').length,
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'Pending').length,
        processingOrders: orders.filter(o => o.status === 'Processing').length,
        deliveredOrders: deliveredOrdersList.length,
        returnedOrders: orders.filter(o => o.status === 'Returned').length,
        cancelledOrders: orders.filter(o => o.status === 'Cancelled').length,
        totalDeliveredAmount: deliveredOrdersList.reduce((sum, order) => sum + order.totalAmount, 0),
        totalProfit: deliveredOrdersList.reduce((sum, order) => sum + order.profit, 0),
        totalCancelCharge: cancelledOrReturnedOrders.reduce((sum, order) => sum + order.courierCharge, 0),
        totalWithdrawalCount: withdrawals.length,
        totalWithdrawalAmount: completedWithdrawals.reduce((sum, w) => sum + w.amount, 0),
        pendingWithdrawalCount: pendingWithdrawals.length,
        completedWithdrawalCount: completedWithdrawals.length,
        openSupportTickets: ticketSnapshot.size,
    };
    
    let orderChartData: OrderChartData[] = [];
    let withdrawalChartData: WithdrawalChartData[] = [];
    let financialChartData: FinancialChartData[] = [];

    if (view === 'daily') {
        const dateInterval = dateRange.from && dateRange.to
            ? eachDayOfInterval({ start: dateRange.from, end: dateRange.to })
            : Array.from({ length: 30 }, (_, i) => subDays(new Date(), i)).reverse();

        // Process Orders
        const orderDataByDay = dateInterval.reduce((acc, dt) => {
            const dateStr = format(startOfDay(dt), 'yyyy-MM-dd');
            acc[dateStr] = { Orders: 0, Pending: 0, Processing: 0, Delivered: 0, Returned: 0, Cancelled: 0 };
            return acc;
        }, {} as Record<string, Omit<OrderChartData, 'date'>>);
        
        orders.forEach(order => {
            if (order.orderDate) {
                const dateStr = format(startOfDay(order.orderDate), 'yyyy-MM-dd');
                if (dateStr in orderDataByDay) {
                    const dayData = orderDataByDay[dateStr];
                    dayData.Orders += 1;
                    if (order.status) {
                        dayData[order.status as keyof typeof dayData] = (dayData[order.status as keyof typeof dayData] || 0) + 1;
                    }
                }
            }
        });
        orderChartData = Object.entries(orderDataByDay).map(([date, data]) => ({
          date: format(new Date(date), 'MMM d'), ...data,
        }));
        
        // Process Withdrawals
        const withdrawalDataByDay = dateInterval.reduce((acc, dt) => {
            const dateStr = format(startOfDay(dt), 'yyyy-MM-dd');
            acc[dateStr] = { totalAmount: 0, completed: 0, pending: 0 };
            return acc;
        }, {} as Record<string, Omit<WithdrawalChartData, 'date'>>);

        withdrawals.forEach(withdrawal => {
             const dateStr = format(startOfDay(withdrawal.requestDate), 'yyyy-MM-dd');
             if(dateStr in withdrawalDataByDay) {
                 const dayData = withdrawalDataByDay[dateStr];
                 if(withdrawal.status === 'completed') {
                     dayData.totalAmount += withdrawal.amount;
                     dayData.completed += 1;
                 }
                 if(withdrawal.status === 'pending') {
                     dayData.pending += 1;
                 }
             }
        });
        withdrawalChartData = Object.entries(withdrawalDataByDay).map(([date, data]) => ({
            date: format(new Date(date), 'MMM d'), ...data
        }));

        // Process Financials
        const financialDataByDay = dateInterval.reduce((acc, dt) => {
            const dateStr = format(startOfDay(dt), 'yyyy-MM-dd');
            acc[dateStr] = { profit: 0, deliveredAmount: 0, cancelCharge: 0 };
            return acc;
        }, {} as Record<string, Omit<FinancialChartData, 'date'>>);

        orders.forEach(order => {
            const dateStr = format(startOfDay(order.orderDate), 'yyyy-MM-dd');
            if (dateStr in financialDataByDay) {
                const dayData = financialDataByDay[dateStr];
                if (order.status === 'Delivered') {
                    dayData.profit += order.profit;
                    dayData.deliveredAmount += order.totalAmount;
                }
                if (order.status === 'Cancelled' || order.status === 'Returned') {
                    dayData.cancelCharge += order.courierCharge;
                }
            }
        });
        financialChartData = Object.entries(financialDataByDay).map(([date, data]) => ({
            date: format(new Date(date), 'MMM d'), ...data,
        }));


    } else { // Monthly view
        const today = new Date();
        const last12MonthsInterval = eachMonthOfInterval({ start: subMonths(today, 11), end: today });
        
        // Process Orders
        const orderDataByMonth = last12MonthsInterval.reduce((acc, dt) => {
            const monthStr = format(startOfMonth(dt), 'yyyy-MM');
            acc[monthStr] = { Orders: 0, Pending: 0, Processing: 0, Delivered: 0, Returned: 0, Cancelled: 0 };
            return acc;
        }, {} as Record<string, Omit<OrderChartData, 'date'>>);

        orders.forEach(order => {
            if (order.orderDate) {
                const monthStr = format(startOfMonth(order.orderDate), 'yyyy-MM');
                if (monthStr in orderDataByMonth) {
                    const monthData = orderDataByMonth[monthStr];
                    monthData.Orders += 1;
                    if (order.status) {
                        monthData[order.status as keyof typeof monthData] = (monthData[order.status as keyof typeof monthData] || 0) + 1;
                    }
                }
            }
        });
        orderChartData = Object.entries(orderDataByMonth).map(([date, data]) => ({
            date: format(new Date(date), 'MMM yyyy'), ...data,
        }));

        // Process Withdrawals
        const withdrawalDataByMonth = last12MonthsInterval.reduce((acc, dt) => {
            const monthStr = format(startOfMonth(dt), 'yyyy-MM');
            acc[monthStr] = { totalAmount: 0, completed: 0, pending: 0 };
            return acc;
        }, {} as Record<string, Omit<WithdrawalChartData, 'date'>>);
    
        withdrawals.forEach(withdrawal => {
            const monthStr = format(startOfMonth(withdrawal.requestDate), 'yyyy-MM');
            if (monthStr in withdrawalDataByMonth) {
                const monthData = withdrawalDataByMonth[monthStr];
                if (withdrawal.status === 'completed') {
                    monthData.totalAmount += withdrawal.amount;
                    monthData.completed += 1;
                }
                if(withdrawal.status === 'pending') {
                    monthData.pending +=1;
                }
            }
        });
        withdrawalChartData = Object.entries(withdrawalDataByMonth).map(([date, data]) => ({
            date: format(new Date(date), 'MMM yyyy'), ...data,
        }));

        // Process Financials
        const financialDataByMonth = last12MonthsInterval.reduce((acc, dt) => {
            const monthStr = format(startOfMonth(dt), 'yyyy-MM');
            acc[monthStr] = { profit: 0, deliveredAmount: 0, cancelCharge: 0 };
            return acc;
        }, {} as Record<string, Omit<FinancialChartData, 'date'>>);

        orders.forEach(order => {
            const monthStr = format(startOfMonth(order.orderDate), 'yyyy-MM');
            if (monthStr in financialDataByMonth) {
                const monthData = financialDataByMonth[monthStr];
                if (order.status === 'Delivered') {
                    monthData.profit += order.profit;
                    monthData.deliveredAmount += order.totalAmount;
                }
                if (order.status === 'Cancelled' || order.status === 'Returned') {
                    monthData.cancelCharge += order.courierCharge;
                }
            }
        });
        financialChartData = Object.entries(financialDataByMonth).map(([date, data]) => ({
            date: format(new Date(date), 'MMM yyyy'), ...data,
        }));
    }

    return { stats, orderChartData, withdrawalChartData, financialChartData };
}

const StatCard = ({ title, value, icon: Icon, className }: { title: string, value: string | number, icon: React.ElementType, className?: string }) => (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
);

const orderChartConfig = {
  Orders: { label: "Orders", color: "hsl(var(--chart-1))" },
  Pending: { label: "Pending", color: "hsl(var(--chart-2))" },
  Processing: { label: "Processing", color: "hsl(var(--chart-3))" },
  Delivered: { label: "Delivered", color: "hsl(var(--chart-4))" },
  Returned: { label: "Returned", color: "hsl(var(--chart-5))" },
  Cancelled: { label: "Cancelled", color: "hsl(var(--destructive))" },
} satisfies ChartConfig;

const withdrawalChartConfig = {
  totalAmount: { label: "Total Amount", color: "hsl(var(--chart-1))" },
  completed: { label: "Completed", color: "hsl(var(--chart-2))" },
  pending: { label: "Pending", color: "hsl(var(--chart-3))" },
} satisfies ChartConfig;

const financialChartConfig = {
  profit: { label: "Profit", color: "hsl(var(--chart-1))" },
  deliveredAmount: { label: "Delivered Amount", color: "hsl(var(--chart-2))" },
  cancelCharge: { label: "Cancel Charge", color: "hsl(var(--destructive))" },
} satisfies ChartConfig;


export default function AdminDashboardPage() {
    const [dashboardData, setDashboardData] = React.useState<DashboardData | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [lastUpdated, setLastUpdated] = React.useState(new Date());
    
    // State for Order Chart
    const [orderChartView, setOrderChartView] = React.useState<ChartView>('daily');
    const [orderDate, setOrderDate] = React.useState<DateRange | undefined>({
        from: subDays(new Date(), 29),
        to: new Date(),
    });

    // State for Withdrawal Chart
    const [withdrawalChartView, setWithdrawalChartView] = React.useState<ChartView>('daily');
    const [withdrawalDate, setWithdrawalDate] = React.useState<DateRange | undefined>({
        from: subDays(new Date(), 29),
        to: new Date(),
    });

    // State for Financial Chart
    const [financialChartView, setFinancialChartView] = React.useState<ChartView>('daily');
    const [financialDate, setFinancialDate] = React.useState<DateRange | undefined>({
        from: subDays(new Date(), 29),
        to: new Date(),
    });

    const fetchData = React.useCallback(async (view: ChartView, range: DateRange) => {
        setLoading(true);
        try {
            const data = await getDashboardData(range, view);
            setDashboardData(data);
            setLastUpdated(new Date());
        } catch (err) {
            console.error("Failed to load dashboard data:", err);
        } finally {
            setLoading(false);
        }
    }, []);

     React.useEffect(() => {
        const currentRange = orderChartView === 'daily' ? (orderDate ?? { from: subDays(new Date(), 29), to: new Date() }) : { from: subMonths(new Date(), 12), to: new Date() };
        fetchData(orderChartView, currentRange);
    }, [orderChartView, orderDate, fetchData]);

    React.useEffect(() => {
        const currentRange = withdrawalChartView === 'daily' ? (withdrawalDate ?? { from: subDays(new Date(), 29), to: new Date() }) : { from: subMonths(new Date(), 12), to: new Date() };
        fetchData(withdrawalChartView, currentRange);
    }, [withdrawalChartView, withdrawalDate, fetchData]);

    React.useEffect(() => {
        const currentRange = financialChartView === 'daily' ? (financialDate ?? { from: subDays(new Date(), 29), to: new Date() }) : { from: subMonths(new Date(), 12), to: new Date() };
        fetchData(financialChartView, currentRange);
    }, [financialChartView, financialDate, fetchData]);


  if (loading || !dashboardData) {
      return <div className="p-8">Loading dashboard...</div>;
  }

  const { 
    stats,
    orderChartData,
    withdrawalChartData,
    financialChartData
  } = dashboardData;
  
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
          <p className="text-muted-foreground">An overview of your platform's activities.</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Resellers" value={stats.totalResellers} icon={Users} />
        <StatCard title="Pending Resellers" value={stats.pendingResellers} icon={UserPlus} className={stats.pendingResellers > 0 ? 'bg-red-100 dark:bg-red-900/50 border-red-200 dark:border-red-800' : ''} />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={ShoppingCart} />
        <StatCard title="Total Delivered" value={stats.deliveredOrders} icon={Truck} />
        <StatCard title="Total Cancelled" value={stats.cancelledOrders} icon={XCircle} />

        <StatCard title="Total Processing" value={stats.processingOrders} icon={RefreshCw} className={stats.processingOrders > 0 ? 'bg-orange-100 dark:bg-orange-900/50 border-orange-200 dark:border-orange-800' : ''} />
        <StatCard title="Total Returned" value={stats.returnedOrders} icon={Undo} />
        <StatCard title="Total Pending Orders" value={stats.pendingOrders} icon={List} className={stats.pendingOrders > 0 ? 'bg-red-100 dark:bg-red-900/50 border-red-200 dark:border-red-800' : ''} />
        <StatCard title="Total Delivered Amount" value={`৳${stats.totalDeliveredAmount.toFixed(0)}`} icon={DollarSign} />
        <StatCard title="Total Cancel Charge" value={`৳${stats.totalCancelCharge.toFixed(0)}`} icon={DollarSign} />

        <StatCard title="Total Profit" value={`৳${stats.totalProfit.toFixed(0)}`} icon={BarChart} />
        <StatCard title="Total Withdrawals" value={stats.totalWithdrawalCount} icon={Landmark} />
        <StatCard title="Total Withdrawn Amount" value={`৳${stats.totalWithdrawalAmount.toFixed(0)}`} icon={Landmark} />
        <StatCard title="Pending Withdrawals" value={stats.pendingWithdrawalCount} icon={Hourglass} className={stats.pendingWithdrawalCount > 0 ? 'bg-red-100 dark:bg-red-900/50 border-red-200 dark:border-red-800' : ''} />
        <StatCard title="Completed Withdrawals" value={stats.completedWithdrawalCount} icon={CheckCircle} />
        
        <div className="lg:col-span-1">
            <StatCard title="Open Support Tickets" value={stats.openSupportTickets} icon={Ticket} />
        </div>
      </div>

       <Card>
          <CardHeader>
             <Tabs defaultValue="daily" onValueChange={(value) => setOrderChartView(value as ChartView)}>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Order Trends</CardTitle>
                    <CardDescription>
                        A visual representation of orders over your selected time period. Last updated: {format(lastUpdated, 'PPpp')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                     <TabsList>
                        <TabsTrigger value="daily">Daily</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                            "w-[300px] justify-start text-left font-normal",
                            !orderDate && "text-muted-foreground",
                            orderChartView === 'monthly' && 'opacity-50 cursor-not-allowed'
                            )}
                            disabled={orderChartView === 'monthly'}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {orderDate?.from ? (
                            orderDate.to ? (
                                <>
                                {format(orderDate.from, "LLL dd, y")} -{" "}
                                {format(orderDate.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(orderDate.from, "LLL dd, y")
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
                            defaultMonth={orderDate?.from}
                            selected={orderDate}
                            onSelect={setOrderDate}
                            numberOfMonths={2}
                        />
                        </PopoverContent>
                    </Popover>
                  </div>
                </div>
            </Tabs>
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="h-[250px] w-full flex items-center justify-center">Loading chart data...</div>
            ) : (
                <ChartContainer config={orderChartConfig} className="h-[250px] w-full">
                <LineChart accessibilityLayer data={orderChartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        tickFormatter={(value) => value}
                    />
                    <YAxis
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                    />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Line dataKey="Orders" type="monotone" stroke="var(--color-Orders)" strokeWidth={2} dot={false} />
                    <Line dataKey="Pending" type="monotone" stroke="var(--color-Pending)" strokeWidth={2} dot={false} />
                    <Line dataKey="Processing" type="monotone" stroke="var(--color-Processing)" strokeWidth={2} dot={false} />
                    <Line dataKey="Delivered" type="monotone" stroke="var(--color-Delivered)" strokeWidth={2} dot={false} />
                    <Line dataKey="Returned" type="monotone" stroke="var(--color-Returned)" strokeWidth={2} dot={false} />
                    <Line dataKey="Cancelled" type="monotone" stroke="var(--color-Cancelled)" strokeWidth={2} dot={false} />
                </LineChart>
                </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
               <Tabs defaultValue="daily" onValueChange={(value) => setWithdrawalChartView(value as ChartView)}>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Withdrawal Trends</CardTitle>
                    <CardDescription>
                        A visual representation of withdrawals over your selected time period. Last updated: {format(lastUpdated, 'PPpp')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                     <TabsList>
                        <TabsTrigger value="daily">Daily</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="withdrawal-date"
                            variant={"outline"}
                            className={cn(
                            "w-[300px] justify-start text-left font-normal",
                            !withdrawalDate && "text-muted-foreground",
                            withdrawalChartView === 'monthly' && 'opacity-50 cursor-not-allowed'
                            )}
                            disabled={withdrawalChartView === 'monthly'}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {withdrawalDate?.from ? (
                            withdrawalDate.to ? (
                                <>
                                {format(withdrawalDate.from, "LLL dd, y")} -{" "}
                                {format(withdrawalDate.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(withdrawalDate.from, "LLL dd, y")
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
                            defaultMonth={withdrawalDate?.from}
                            selected={withdrawalDate}
                            onSelect={setWithdrawalDate}
                            numberOfMonths={2}
                        />
                        </PopoverContent>
                    </Popover>
                  </div>
                </div>
            </Tabs>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="h-[250px] w-full flex items-center justify-center">Loading chart data...</div>
                ) : (
                    <ChartContainer config={withdrawalChartConfig} className="h-[250px] w-full">
                        <LineChart accessibilityLayer data={withdrawalChartData}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value) => value}
                            />
                            <YAxis 
                                yAxisId="left" 
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                                tickFormatter={(value) => `৳${value}`}
                            />
                            <YAxis 
                                yAxisId="right" 
                                orientation="right" 
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                            />
                            <ChartTooltip 
                                cursor={false}
                                content={<ChartTooltipContent />} 
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                            <Line yAxisId="left" dataKey="totalAmount" type="monotone" stroke="var(--color-totalAmount)" strokeWidth={2} dot={false} name="Total Amount" />
                            <Line yAxisId="right" dataKey="completed" type="monotone" stroke="var(--color-completed)" strokeWidth={2} dot={false} name="Completed" />
                            <Line yAxisId="right" dataKey="pending" type="monotone" stroke="var(--color-pending)" strokeWidth={2} dot={false} name="Pending" />
                        </LineChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
               <Tabs defaultValue="daily" onValueChange={(value) => setFinancialChartView(value as ChartView)}>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Financial Trends</CardTitle>
                    <CardDescription>
                        A visual representation of financials over your selected time period. Last updated: {format(lastUpdated, 'PPpp')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                     <TabsList>
                        <TabsTrigger value="daily">Daily</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="financial-date"
                            variant={"outline"}
                            className={cn(
                            "w-[300px] justify-start text-left font-normal",
                            !financialDate && "text-muted-foreground",
                            financialChartView === 'monthly' && 'opacity-50 cursor-not-allowed'
                            )}
                            disabled={financialChartView === 'monthly'}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {financialDate?.from ? (
                            financialDate.to ? (
                                <>
                                {format(financialDate.from, "LLL dd, y")} -{" "}
                                {format(financialDate.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(financialDate.from, "LLL dd, y")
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
                            defaultMonth={financialDate?.from}
                            selected={financialDate}
                            onSelect={setFinancialDate}
                            numberOfMonths={2}
                        />
                        </PopoverContent>
                    </Popover>
                  </div>
                </div>
            </Tabs>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="h-[250px] w-full flex items-center justify-center">Loading chart data...</div>
                ) : (
                    <ChartContainer config={financialChartConfig} className="h-[250px] w-full">
                        <LineChart accessibilityLayer data={financialChartData}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value) => value}
                            />
                            <YAxis 
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                                tickFormatter={(value) => `৳${value}`}
                            />
                            <ChartTooltip 
                                cursor={false}
                                content={<ChartTooltipContent />} 
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                            <Line dataKey="profit" type="monotone" stroke="var(--color-profit)" strokeWidth={2} dot={false} name="Profit" />
                            <Line dataKey="deliveredAmount" type="monotone" stroke="var(--color-deliveredAmount)" strokeWidth={2} dot={false} name="Delivered Amount" />
                            <Line dataKey="cancelCharge" type="monotone" stroke="var(--color-cancelCharge)" strokeWidth={2} dot={false} name="Cancel Charge" />
                        </LineChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    </div>
  );
}

    