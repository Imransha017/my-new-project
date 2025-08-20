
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
import { Eye, Loader2, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleCreateTicket } from './actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

async function getSupportTickets(resellerId: string): Promise<SupportTicket[]> {
    if (!resellerId) return [];
    const ticketsCol = collection(db, 'support_tickets');
    const q = query(
        ticketsCol, 
        where('resellerId', '==', resellerId), 
        orderBy('createdAt', 'desc')
    );
    const ticketSnapshot = await getDocs(q);
    
    const allTickets = ticketSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        } as SupportTicket;
    });

    return allTickets;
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
        <Button type="submit" disabled={pending}>
            {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : 'Submit Ticket'}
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
    const closeButtonRef = useRef<HTMLButtonElement>(null);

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
                console.error("Failed to fetch support tickets:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, authLoading, router]);

    useEffect(() => {
        if (createState.message) {
            if(!createState.success) {
                toast({
                    title: 'Error',
                    description: createState.message,
                    variant: 'destructive',
                });
            } else {
                 closeButtonRef.current?.click();
            }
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
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">Support Center</h1>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                           <PlusCircle className="mr-2 h-4 w-4" /> Create New Ticket
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <form action={formAction} ref={formRef}>
                             <DialogHeader>
                                <DialogTitle>Create a New Support Ticket</DialogTitle>
                                <DialogDescription>
                                    Please describe your issue below. Our support team will get back to you shortly.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-4">
                               <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" name="subject" placeholder="e.g., Issue with my last withdrawal" required />
                                    {createState?.issues?.subject && <p className="text-sm text-red-500">{createState.issues.subject[0]}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="orderId">Order ID (Optional)</Label>
                                     <Select name="orderId">
                                        <SelectTrigger id="orderId">
                                            <SelectValue placeholder="Select an order ID if applicable" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">None</SelectItem>
                                            {orders.map(order => (
                                                <SelectItem key={order.id} value={order.id}>
                                                    {order.id.slice(0, 8)}... - {order.customerName}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {createState?.issues?.orderId && <p className="text-sm text-red-500">{createState.issues.orderId[0]}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea id="message" name="message" placeholder="Describe your problem in detail..." rows={5} required />
                                    {createState?.issues?.message && <p className="text-sm text-red-500">{createState.issues.message[0]}</p>}
                                </div>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary" ref={closeButtonRef}>Cancel</Button>
                                </DialogClose>
                                <CreateTicketButton />
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>My Support Tickets</CardTitle>
                    <CardDescription>A list of all your support tickets and their status.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Created At</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">
                                        You have not created any support tickets yet.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell>{format(new Date(ticket.createdAt), 'PP')}</TableCell>
                                        <TableCell className="font-medium">{ticket.subject}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(ticket.status)} className={getStatusBadgeClass(ticket.status)}>
                                                {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/dashboard/support-center/${ticket.id}`}>
                                                    <Eye className="mr-2 h-4 w-4" /> View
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
