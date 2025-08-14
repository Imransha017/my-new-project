
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, UserPlus, ShoppingCart, List, RefreshCw, Undo, XCircle, Truck, DollarSign, BarChart, Landmark, Hourglass, CheckCircle, Ticket } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import type { Order, Reseller } from '@/lib/types';

async function getDashboardData() {
    const resellersCollection = collection(db, 'resellers');
    const ordersCollection = collection(db, 'orders');

    const [resellerSnapshot, orderSnapshot] = await Promise.all([
        getDocs(resellersCollection),
        getDocs(query(ordersCollection))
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

    const totalResellers = resellers.length;
    const pendingResellers = resellers.filter(r => r.status === 'pending').length;

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const processingOrders = orders.filter(o => o.status === 'Processing').length;
    const deliveredOrdersList = orders.filter(o => o.status === 'Delivered');
    const deliveredOrders = deliveredOrdersList.length;
    const returnedOrders = orders.filter(o => o.status === 'Returned').length;
    const cancelledOrders = orders.filter(o => o.status === 'Cancelled').length;

    const totalDeliveredAmount = deliveredOrdersList.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalProfit = deliveredOrdersList.reduce((sum, order) => sum + order.profit, 0);
    
    // Placeholder values as per image
    const totalCancelCharge = 0;
    const totalWithdrawalCount = 0;
    const totalWithdrawalAmount = 0;
    const pendingWithdrawal = 0;
    const completedWithdrawal = 0;
    const openSupportTickets = 0;


    return {
        totalResellers,
        pendingResellers,
        totalOrders,
        pendingOrders,
        processingOrders,
        deliveredOrders,
        returnedOrders,
        cancelledOrders,
        totalDeliveredAmount,
        totalCancelCharge,
        totalProfit,
        totalWithdrawalCount,
        totalWithdrawalAmount,
        pendingWithdrawal,
        completedWithdrawal,
        openSupportTickets,
    };
}

const StatCard = ({ title, value, icon: Icon, isHighlighted = false }: { title: string, value: string | number, icon: React.ElementType, isHighlighted?: boolean }) => (
    <Card className={isHighlighted ? 'bg-red-100 dark:bg-red-900/50 border-red-200 dark:border-red-800' : ''}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
);

export default async function AdminDashboardPage() {
  const { 
    totalResellers,
    pendingResellers,
    totalOrders,
    pendingOrders,
    processingOrders,
    deliveredOrders,
    returnedOrders,
    cancelledOrders,
    totalDeliveredAmount,
    totalCancelCharge,
    totalProfit,
    totalWithdrawalCount,
    totalWithdrawalAmount,
    pendingWithdrawal,
    completedWithdrawal,
    openSupportTickets,
  } = await getDashboardData();
  
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-2 font-headline">অ্যাডমিন ড্যাশবোর্ড</h1>
      <p className="text-muted-foreground mb-6">আপনার প্ল্যাটফর্মের কার্যক্রমের সারসংক্ষেপ।</p>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="মোট রিসেলার" value={totalResellers} icon={Users} />
        <StatCard title="রিসেলার পেন্ডিং" value={pendingResellers} icon={UserPlus} />
        <StatCard title="মোট অর্ডার" value={totalOrders} icon={ShoppingCart} />
        <StatCard title="মোট ডেলিভারি" value={deliveredOrders} icon={Truck} />
        <StatCard title="মোট ক্যানসেল" value={cancelledOrders} icon={XCircle} />

        <StatCard title="মোট প্রসেসিং" value={processingOrders} icon={RefreshCw} />
        <StatCard title="মোট রিটার্ন" value={returnedOrders} icon={Undo} />
        <StatCard title="মোট পেন্ডিং অর্ডার" value={pendingOrders} icon={List} isHighlighted={true} />
        <StatCard title="মোট ডেলিভারি টাকা" value={`৳${totalDeliveredAmount.toFixed(2)}`} icon={DollarSign} />
        <StatCard title="মোট ক্যানসেল চার্জ" value={`৳${totalCancelCharge.toFixed(2)}`} icon={DollarSign} />

        <StatCard title="মোট লাভ" value={`৳${totalProfit.toFixed(2)}`} icon={BarChart} />
        <StatCard title="মোট উইথড্র সংখ্যা" value={totalWithdrawalCount} icon={Landmark} />
        <StatCard title="মোট উইথড্র টাকা" value={`৳${totalWithdrawalAmount.toFixed(2)}`} icon={Landmark} />
        <StatCard title="পেন্ডিং উইথড্র" value={pendingWithdrawal} icon={Hourglass} />
        <StatCard title="কমপ্লিট উইথড্র" value={completedWithdrawal} icon={CheckCircle} />
        
        <div className="lg:col-span-1">
            <StatCard title="খোলা সাপোর্ট টিকেট" value={openSupportTickets} icon={Ticket} />
        </div>
      </div>
    </div>
  );
}
