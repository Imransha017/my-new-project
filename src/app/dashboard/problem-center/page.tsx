
'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { handleSubmitTicket } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, MessageSquare } from 'lucide-react';
import type { Order, ProblemTicket } from '@/lib/types';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Submitting...
        </>
      ) : (
        <>
          <Send className="mr-2 h-4 w-4" />
          Submit Ticket
        </>
      )}
    </Button>
  );
}

async function getResellerData(resellerId: string): Promise<{ orders: Order[], tickets: ProblemTicket[] }> {
    if (!resellerId) return { orders: [], tickets: [] };

    const ordersCol = collection(db, 'orders');
    const ticketsCol = collection(db, 'problemTickets');

    const ordersQuery = query(ordersCol, where('resellerId', '==', resellerId), where('status', '==', 'Delivered'));
    const ticketsQuery = query(ticketsCol, where('resellerId', '==', resellerId), orderBy('createdAt', 'desc'));

    const [orderSnapshot, ticketSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(ticketsQuery),
    ]);

    const orders = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    const tickets = ticketSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        } as ProblemTicket
    });

    return { orders, tickets };
}


export default function ProblemCenterPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<ProblemTicket[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const action = handleSubmitTicket.bind(null, user!);
  const [state, formAction] = useActionState(action, { success: false, message: '' });

  const fetchTickets = async () => {
    if (!user) return;
    setDataLoading(true);
    const { orders, tickets } = await getResellerData(user.id);
    setOrders(orders);
    setTickets(tickets);
    setDataLoading(false);
  }

  useEffect(() => {
    if (user) {
        fetchTickets();
    }
  }, [user]);
  
  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
      if (state.success) {
        formRef.current?.reset();
        fetchTickets();
      }
    }
  }, [state, toast]);

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }
  
  if (!user) {
    return <div className="p-8">Please log in to view this page.</div>;
  }

  const getStatusBadgeVariant = (status: ProblemTicket['status']) => {
    switch (status) {
      case 'Open': return 'destructive';
      case 'In Progress': return 'secondary';
      case 'Closed': return 'default';
      default: return 'outline';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Problem Center</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
           <form action={formAction} ref={formRef}>
            <Card>
              <CardHeader>
                <CardTitle>Create a New Ticket</CardTitle>
                <CardDescription>
                  If you have a problem, please let us know.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="orderId">Related Order (Optional)</Label>
                  <Select name="orderId">
                    <SelectTrigger>
                      <SelectValue placeholder="Select an order if applicable" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {orders.map(order => (
                        <SelectItem key={order.id} value={order.id}>
                          Order #{order.id.slice(0, 8)} - {order.customerName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" name="subject" placeholder="e.g., Late Delivery" required />
                  {state?.issues?.subject && <p className="text-sm text-red-500">{state.issues.subject[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" name="message" placeholder="Describe your issue in detail..." rows={6} required />
                  {state?.issues?.message && <p className="text-sm text-red-500">{state.issues.message[0]}</p>}
                </div>
              </CardContent>
              <CardFooter>
                <SubmitButton />
              </CardFooter>
            </Card>
          </form>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
                <CardTitle>Your Submitted Tickets</CardTitle>
                <CardDescription>Here is a list of all your problem tickets.</CardDescription>
            </CardHeader>
            <CardContent>
                {dataLoading ? <p>Loading tickets...</p> : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tickets.length > 0 ? tickets.map(ticket => (
                            <TableRow key={ticket.id}>
                                <TableCell>{format(new Date(ticket.createdAt), 'PP')}</TableCell>
                                <TableCell>{ticket.subject}</TableCell>
                                <TableCell>{ticket.orderId ? `#${ticket.orderId.slice(0,8)}` : 'N/A'}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusBadgeVariant(ticket.status)}>{ticket.status}</Badge>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/dashboard/problem-center/${ticket.id}`}>
                                            {ticket.hasUnreadAdminMessage ? (
                                                <MessageSquare className="h-5 w-5 text-blue-500" />
                                            ) : (
                                                <MessageSquare className="h-5 w-5" />
                                            )}
                                        </Link>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )) : (
                             <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">No tickets found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                  </Table>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
