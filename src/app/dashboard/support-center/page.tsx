
'use client';

import { useState, useEffect, useActionState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { SupportTicket, Order } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Eye, Loader2, BookHead } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleCreateTicket } from './actions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

async function getSupportTickets(resellerId: string): Promise<SupportTicket[]> {
    if (!resellerId) return [];
    const ticketsCol = collection(db, 'support_tickets');
    const q = query(ticketsCol, where('resellerId', '==', resellerId), orderBy('createdAt', 'desc'));
    const ticketSnapshot = await getDocs(q);
    return ticketSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        } as SupportTicket;
    });
}

async function getCompletedOrders(resellerId: string): Promise<Order[]> {
    if (!resellerId) return [];
    const ordersCol = collection(db, 'orders');
    const q = query(ordersCol, where('resellerId', '==', resellerId), where('status', '==', 'Delivered'));
    const orderSnapshot = await getDocs(q);
    return orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
}

function CreateTicketButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="bg-orange-500 hover:bg-orange-600">
            {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> সাবমিট হচ্ছে...</> : <>সাবমিট করুন</>}
        </Button>
    )
}

export default function SupportCenterPage() {
    const { user, loading: authLoading } = useAuth();
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast();
    const formRef = useRef<HTMLFormElement>(null);

    const createTicketAction = handleCreateTicket.bind(null, user!);
    const [createState, formAction] = useActionState(createTicketAction, { success: false, message: '' });

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            try {
                const [userTickets, userOrders] = await Promise.all([
                    getSupportTickets(user.id),
                    getCompletedOrders(user.id)
                ]);
                setTickets(userTickets);
                setOrders(userOrders);
            } catch (error) {
                console.error("Failed to fetch support center data:", error);
                toast({ title: 'Error', description: 'Failed to load data.', variant: 'destructive' });
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, authLoading, router, toast]);

    useEffect(() => {
        if (createState.message && !createState.success) {
            toast({
                title: 'ত্রুটি',
                description: createState.message,
                variant: 'destructive',
            });
        }
    }, [createState, toast]);

    const getStatusBadgeVariant = (status: SupportTicket['status']) => {
        return status === 'open' ? 'secondary' : 'default';
    };

    const getStatusBadgeClass = (status: SupportTicket['status']) => {
        switch (status) {
            case 'open': return 'bg-orange-100 text-orange-800';
            case 'closed': return 'bg-green-100 text-green-800';
            default: return '';
        }
    };

    if (loading || authLoading) {
        return <div className="p-8">Loading support center...</div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8">
            <h1 className="text-3xl font-bold tracking-tight font-headline">সাপোর্ট সেন্টার</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BookHead className="h-6 w-6 text-primary"/> সাপোর্ট টিকেট</CardTitle>
                </CardHeader>
                <form action={formAction} ref={formRef}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="orderId">অর্ডার আইডি <span className="text-red-500">*</span></Label>
                             <Select name="orderId" required>
                                <SelectTrigger id="orderId">
                                    <SelectValue placeholder="একটি অর্ডার আইডি নির্বাচন করুন" />
                                </SelectTrigger>
                                <SelectContent>
                                    {orders.map(order => (
                                        <SelectItem key={order.id} value={order.id}>
                                            {order.id.slice(0, 8)}... - {order.customerName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">শুধুমাত্র কমপ্লিট হওয়া অর্ডার সম্পর্কে কোনো প্রব্লেম থাকলে সাবমিট করুন।</p>
                            {createState?.issues?.orderId && <p className="text-sm text-red-500">{createState.issues.orderId[0]}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message">মেসেজ লিখুন <span className="text-red-500">*</span></Label>
                            <Textarea id="message" name="message" placeholder="আপনার সমস্যাটি বিস্তারিত লিখুন..." rows={5} required />
                             <p className="text-xs text-red-500">মেসেজটি সংক্ষিপ্ত আকারে লিখুন। মেসেজ এর ভেতরে কাস্টমার এর মোবাইল নম্বর অথবা অর্ডার আইডি লিখলে সাপোর্ট টিকেট টি বাতিল করা হবে।</p>
                            {createState?.issues?.message && <p className="text-sm text-red-500">{createState.issues.message[0]}</p>}
                        </div>
                    </CardContent>
                    <CardFooter>
                        <CreateTicketButton />
                    </CardFooter>
                </form>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>সাপোর্ট টিকেট হিস্ট্রি</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>তারিখ</TableHead>
                                <TableHead>অর্ডার আইডি</TableHead>
                                <TableHead>স্ট্যাটাস</TableHead>
                                <TableHead>দেখুন</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        কোনো টিকেট পাওয়া যায়নি।
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell>{format(new Date(ticket.createdAt), 'PP')}</TableCell>
                                        <TableCell className="font-mono text-xs">{ticket.orderId ? ticket.orderId.slice(0, 8) : 'N/A'}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(ticket.status)} className={getStatusBadgeClass(ticket.status)}>
                                                {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/dashboard/support-center/${ticket.id}`}>
                                                    <Eye className="mr-2 h-4 w-4" /> দেখুন
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
