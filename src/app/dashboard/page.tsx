
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Landmark, ShoppingCart, Truck, List, RefreshCw, Undo, XCircle, Hourglass, Calendar as CalendarIcon, Megaphone } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, Timestamp, orderBy } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import type { Order, Withdrawal, Announcement } from '@/lib/types';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Legend } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { DateRange } from "react-day-picker"
import { format, subDays, startOfDay, eachDayOfInterval, startOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


interface ChartData {
    date: string;
    profit: number;
    Pending: number;
    Processing: number;
    Delivered: number;
    Returned: number;
    Cancelled: number;
}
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
    chartData: ChartData[];
    announcements: Announcement[];
}

type ChartView = 'daily' | 'monthly';

async function getAnnouncements(): Promise<Announcement[]> {
    const announcementsCol = collection(db, 'announcements');
    const q = query(announcementsCol, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: data.date instanceof Timestamp ? data.date.toDate() : new Date(),
        } as Announcement;
    });
}


async function getResellerDashboardData(resellerId: string, dateRange: DateRange, view: ChartView): Promise<DashboardData> {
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
            chartData: [],
            announcements: [],
        };
    }

    const ordersCollection = collection(db, 'orders');
    const withdrawalsCollection = collection(db, 'withdrawals');
    
    const ordersQuery = query(ordersCollection, where('resellerId', '==', resellerId));
    const withdrawalsQuery = query(withdrawalsCollection, where('resellerId', '==', resellerId));
    
    const [orderSnapshot, withdrawalSnapshot, announcements] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(withdrawalsQuery),
        getAnnouncements()
    ]);
    
    const orders = orderSnapshot.docs.map(doc => {
         const data = doc.data();
        return {
            ...data,
            orderDate: data.orderDate instanceof Timestamp ? data.orderDate.toDate() : new Date(data.orderDate),
        } as Order;
    });
    const withdrawals = withdrawalSnapshot.docs.map(doc => doc.data() as Withdrawal);


    let totalProfit = 0;
    let totalDeductions = 0;
    orders.forEach(order => {
        if (order.status === 'Delivered') {
            totalProfit += order.profit;
        } else if (order.status === 'Cancelled') {
            totalDeductions += order.courierCharge;
        }
    });

    const totalWithdrawnAllTime = withdrawals
        .filter(w => w.status === 'completed')
        .reduce((sum, w) => sum + w.amount, 0);

    const pendingWithdrawalAmount = withdrawals
        .filter(w => w.status === 'pending')
        .reduce((sum, w) => sum + w.amount, 0);

    const totalWithdrawnForBalance = withdrawals
        .filter(w => w.status === 'completed' || w.status === 'pending')
        .reduce((sum, w) => sum + w.amount, 0);

    const currentBalance = totalProfit - totalWithdrawnForBalance - totalDeductions;
    
    let chartData: ChartData[] = [];

    if (view === 'daily') {
        const filteredOrders = dateRange.from && dateRange.to 
            ? orders.filter(order => {
                const orderDate = startOfDay(order.orderDate);
                return orderDate >= startOfDay(dateRange.from!) && orderDate <= startOfDay(dateRange.to!);
            })
            : orders;

        const dateInterval = dateRange.from && dateRange.to
            ? eachDayOfInterval({ start: dateRange.from, end: dateRange.to })
            : Array.from({ length: 30 }, (_, i) => subDays(new Date(), i)).reverse();

        const dataByDay = dateInterval.reduce((acc, dt) => {
            const dateStr = format(startOfDay(dt), 'yyyy-MM-dd');
            acc[dateStr] = { profit: 0, Pending: 0, Processing: 0, Delivered: 0, Returned: 0, Cancelled: 0 };
            return acc;
        }, {} as Record<string, Omit<ChartData, 'date'>>);
        
        filteredOrders.forEach(order => {
            if (order.orderDate) {
                const dateStr = format(startOfDay(order.orderDate), 'yyyy-MM-dd');
                if (dateStr in dataByDay) {
                    const dayData = dataByDay[dateStr];
                    if (order.status) {
                        dayData[order.status] = (dayData[order.status] || 0) + 1;
                    }
                    if (order.status === 'Delivered') {
                        dayData.profit += order.profit;
                    }
                }
            }
        });

        chartData = Object.entries(dataByDay).map(([date, data]) => ({
          date: format(new Date(date), 'MMM d'),
          ...data,
        }));
    } else { // Monthly view
        const today = new Date();
        const last12MonthsInterval = eachMonthOfInterval({
            start: subMonths(today, 11),
            end: today
        });
        
        const dataByMonth = last12MonthsInterval.reduce((acc, dt) => {
            const monthStr = format(startOfMonth(dt), 'yyyy-MM');
            acc[monthStr] = { profit: 0, Pending: 0, Processing: 0, Delivered: 0, Returned: 0, Cancelled: 0 };
            return acc;
        }, {} as Record<string, Omit<ChartData, 'date'>>);

        orders.forEach(order => {
            if (order.orderDate) {
                const monthStr = format(startOfMonth(order.orderDate), 'yyyy-MM');
                if (monthStr in dataByMonth) {
                    const monthData = dataByMonth[monthStr];
                    if (order.status) {
                        monthData[order.status] = (monthData[order.status] || 0) + 1;
                    }
                    if (order.status === 'Delivered') {
                        monthData.profit += order.profit;
                    }
                }
            }
        });

        chartData = Object.entries(dataByMonth).map(([date, data]) => ({
            date: format(new Date(date), 'MMM yyyy'),
            ...data,
        }));
    }


    const dashboardData: DashboardData = {
        totalOrders: orders.length,
        deliveredOrders: orders.filter(order => order.status === 'Delivered').length,
        pendingOrders: orders.filter(order => order.status === 'Pending').length,
        processingOrders: orders.filter(order => order.status === 'Processing').length,
        returnedOrders: orders.filter(order => order.status === 'Returned').length,
        cancelledOrders: orders.filter(order => order.status === 'Cancelled').length,
        pendingWithdrawal: pendingWithdrawalAmount,
        currentBalance: currentBalance,
        totalWithdrawal: totalWithdrawnAllTime,
        chartData,
        announcements
    };
    
    return dashboardData;
}

const chartConfig = {
  profit: { label: "Profit", color: "hsl(var(--chart-1))" },
  Pending: { label: "Pending", color: "hsl(var(--chart-2))" },
  Processing: { label: "Processing", color: "hsl(var(--chart-3))" },
  Delivered: { label: "Delivered", color: "hsl(var(--chart-4))" },
  Returned: { label: "Returned", color: "hsl(var(--chart-5))" },
  Cancelled: { label: "Cancelled", color: "hsl(var(--destructive))" },
} satisfies ChartConfig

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

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<ChartView>('daily');
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  });
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (!authLoading && user && (chartView === 'monthly' || (date?.from && date?.to))) {
        setLoading(true);
        // Ensure date is defined for daily view before fetching
        const fetchDate = chartView === 'daily' ? date! : { from: subMonths(new Date(), 12), to: new Date() };
        getResellerDashboardData(user.id, fetchDate, chartView).then(data => {
            setDashboardData(data);
            setLastUpdated(new Date());
            setLoading(false);
        });
    } else if (!authLoading && !user) {
        setLoading(false);
    }
  }, [user, authLoading, date, chartView]);

  if (authLoading || !dashboardData) {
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
      totalWithdrawal,
      chartData,
      announcements,
  } = dashboardData;

  const summaryCards = [
      { title: 'বর্তমান ব্যালেন্স', value: `৳${currentBalance.toFixed(2)}`, description: 'উত্তোলনের জন্য উপলব্ধ', icon: DollarSign, color: 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300' },
      { title: 'মোট উইথড্র', value: `৳${totalWithdrawal.toFixed(2)}`, description: 'এখন পর্যন্ত সফল উত্তোলন', icon: Landmark, color: 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {announcements.length > 0 && (
          <Carousel className="w-full mb-6 bg-orange-100 dark:bg-orange-900/50 rounded-lg" opts={{ loop: true }}>
              <CarouselContent>
                  {announcements.map((ann) => (
                  <CarouselItem key={ann.id}>
                      <div className="p-4 flex items-center gap-4">
                        <Megaphone className="h-8 w-8 text-orange-500" />
                        <div>
                            <h3 className="font-bold text-orange-600">{ann.title}</h3>
                            <p className="text-sm text-foreground">{ann.message}</p>
                        </div>
                      </div>
                  </CarouselItem>
                  ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
          </Carousel>
      )}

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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard title="মোট অর্ডার" value={totalOrders} icon={ShoppingCart} />
        <StatCard title="ডেলিভারি হয়েছে" value={deliveredOrders} icon={Truck} />
        <StatCard title="পেন্ডিং অর্ডার" value={pendingOrders} icon={List} className={pendingOrders > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''} />
        <StatCard title="প্রসেসিং অর্ডার" value={processingOrders} icon={RefreshCw} className={processingOrders > 0 ? 'bg-orange-100 dark:bg-orange-900/50' : ''} />
        <StatCard title="রিটার্ন অর্ডার" value={returnedOrders} icon={Undo} />
        <StatCard title="ক্যানসেল অর্ডার" value={cancelledOrders} icon={XCircle} />
        <StatCard title="উইথড্র পেন্ডিং" value={`৳${pendingWithdrawal.toFixed(2)}`} icon={Hourglass} className={pendingWithdrawal > 0 ? 'bg-red-100 dark:bg-red-900/50' : ''}/>
      </div>

       <Card>
          <CardHeader>
             <Tabs defaultValue="daily" onValueChange={(value) => setChartView(value as ChartView)}>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>অর্ডারের অবস্থা</CardTitle>
                    <CardDescription>
                        আপনার নির্বাচিত সময়সীমার মধ্যে অর্ডারের একটি চিত্র। সর্বশেষ আপডেট: {format(lastUpdated, 'PPpp')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                     <TabsList>
                        <TabsTrigger value="daily">দৈনিক</TabsTrigger>
                        <TabsTrigger value="monthly">মাসিক</TabsTrigger>
                    </TabsList>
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
                            <span>একটি তারিখ নির্বাচন করুন</span>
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
            </Tabs>
          </CardHeader>
          <CardContent>
            {loading ? (
                <div className="h-[250px] w-full flex items-center justify-center">Loading chart data...</div>
            ) : (
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <LineChart accessibilityLayer data={chartData}>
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
    </div>
  );
}

    