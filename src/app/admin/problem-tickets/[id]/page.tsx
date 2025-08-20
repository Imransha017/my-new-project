
'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc, collection, query, orderBy, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ProblemTicket, Message } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { handleSendMessage } from './actions';
import { Loader2, Send, ArrowLeft, User, Shield } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Sending...
        </>
      ) : (
        <>
          <Send className="mr-2 h-4 w-4" />
          Send Message
        </>
      )}
    </Button>
  );
}

async function getTicket(id: string): Promise<ProblemTicket | null> {
    const docRef = doc(db, 'problemTickets', id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
        return null;
    }
    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        createdAt: (data.createdAt as Timestamp).toDate()
    } as ProblemTicket;
}

export default function TicketDetailsPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [ticket, setTicket] = useState<ProblemTicket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const action = handleSendMessage.bind(null, params.id);
  const [state, formAction] = useActionState(action, { success: false, message: '' });

  useEffect(() => {
    async function fetchTicket() {
      setLoading(true);
      const ticketData = await getTicket(params.id);
      if (!ticketData) {
        return notFound();
      }
      setTicket(ticketData);

      if (ticketData.hasUnreadAdminMessage) {
        await updateDoc(doc(db, 'problemTickets', ticketData.id), {
          hasUnreadAdminMessage: false,
        });
      }
    }

    fetchTicket();

    const messagesRef = collection(db, 'problemTickets', params.id, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const msgs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp.toDate(),
      } as Message));
      setMessages(msgs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [params.id, router]);

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
      if (state.success) {
        formRef.current?.reset();
      }
    }
  }, [state, toast]);

  if (loading) {
    return <div className="p-8">Loading ticket details...</div>;
  }

  if (!ticket) {
    return notFound();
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
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" asChild>
            <Link href="/admin/problem-tickets">
                <ArrowLeft className="h-4 w-4" />
            </Link>
        </Button>
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Ticket #{ticket.id.slice(0, 8)}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
           <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
               <ScrollArea className="h-[400px] pr-4">
                 <div className="space-y-4">
                    {/* Initial Ticket Message */}
                    <div className="flex items-end gap-2 justify-start">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback><User/></AvatarFallback>
                      </Avatar>
                      <div className="bg-secondary rounded-lg px-4 py-2 max-w-md">
                        <p className="font-bold">{ticket.subject}</p>
                        <p className="text-sm">{ticket.message}</p>
                        <p className="text-xs opacity-70 mt-1 text-right">{format(new Date(ticket.createdAt), 'PPp')}</p>
                      </div>
                    </div>

                    {/* Chat Messages */}
                    {messages.map((msg) => (
                      <div key={msg.id} className={cn("flex items-end gap-2", msg.sender === 'reseller' ? 'justify-start' : 'justify-end')}>
                        {msg.sender === 'reseller' && (
                          <Avatar className="h-8 w-8">
                            <AvatarFallback><User className="h-5 w-5"/></AvatarFallback>
                          </Avatar>
                        )}
                        <div className={cn("max-w-xs md:max-w-md rounded-lg px-4 py-2", msg.sender === 'reseller' ? 'bg-secondary' : 'bg-primary text-primary-foreground')}>
                          <p className="text-sm">{msg.text}</p>
                          <p className="text-xs opacity-70 mt-1 text-right">{format(new Date(msg.timestamp), 'p')}</p>
                        </div>
                        {msg.sender === 'admin' && (
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary text-primary-foreground"><Shield className="h-5 w-5"/></AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    ))}
                 </div>
               </ScrollArea>
            </CardContent>
            <CardFooter>
              <form action={formAction} ref={formRef} className="w-full space-y-4">
                 <Textarea name="message" placeholder="Type your reply..." required disabled={ticket.status === 'Closed'} />
                 <SubmitButton />
              </form>
            </CardFooter>
           </Card>
        </div>
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle>Ticket Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label>Status</Label>
                        <Badge variant={getStatusBadgeVariant(ticket.status)} className="w-full justify-center py-1 text-base">{ticket.status}</Badge>
                    </div>
                     <div>
                        <Label>Reseller</Label>
                        <p className="font-semibold">{ticket.resellerName}</p>
                        <p className="text-sm text-muted-foreground">{ticket.resellerEmail}</p>
                        <p className="text-sm text-muted-foreground">{ticket.resellerPhone}</p>
                    </div>
                     <div>
                        <Label>Subject</Label>
                        <p className="font-semibold">{ticket.subject}</p>
                    </div>
                     <div>
                        <Label>Created At</Label>
                        <p className="text-sm">{format(new Date(ticket.createdAt), 'PPpp')}</p>
                    </div>
                     {ticket.orderId && (
                        <div>
                            <Label>Related Order</Label>
                             <Button variant="link" asChild className="p-0 h-auto">
                                <Link href={`/admin/orders`}>#{ticket.orderId.slice(0, 8)}</Link>
                             </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
