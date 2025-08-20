
'use client';

import { useEffect, useState, useActionState, useRef } from 'react';
import { doc, getDoc, collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { SupportTicket, SupportMessage } from '@/lib/types';
import { notFound, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ArrowLeft, Loader2, Send, User, Shield, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { handleReply, handleCloseTicket } from '../actions';
import { useFormStatus } from 'react-dom';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';

function ReplyButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : <><Send className="mr-2 h-4 w-4" /> Send Reply</>}
        </Button>
    )
}

export default function AdminTicketDetailsPage({ params }: { params: { id: string } }) {
    const [ticket, setTicket] = useState<SupportTicket | null>(null);
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);

    const replyAction = handleReply.bind(null, params.id);
    const [replyState, formAction] = useActionState(replyAction, { success: false, message: '' });

    useEffect(() => {
        const docRef = doc(db, 'support_tickets', params.id);
        const unsubscribeTicket = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setTicket({ 
                    id: docSnap.id, 
                    ...data,
                    createdAt: data.createdAt.toDate(),
                } as SupportTicket);
            } else {
                notFound();
            }
            setLoading(false);
        });

        const messagesRef = collection(db, 'support_tickets', params.id, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));
        const unsubscribeMessages = onSnapshot(q, (querySnapshot) => {
            setMessages(querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp.toDate(),
            } as SupportMessage)));
        });

        return () => {
            unsubscribeTicket();
            unsubscribeMessages();
        };
    }, [params.id]);

    useEffect(() => {
        if(replyState.message) {
            toast({
                title: replyState.success ? 'Success' : 'Error',
                description: replyState.message,
                variant: replyState.success ? 'default' : 'destructive',
            });
            if(replyState.success) {
                formRef.current?.reset();
            }
        }
    }, [replyState, toast]);

    const onCloseTicket = async () => {
        const result = await handleCloseTicket(params.id);
        toast({
            title: result.success ? 'Success' : 'Error',
            description: result.message,
            variant: result.success ? 'default' : 'destructive',
        });
    }

    if (loading) {
        return <div className="p-8">Loading ticket details...</div>;
    }

    if (!ticket) {
        return notFound();
    }
    
    const getStatusBadgeVariant = (status: SupportTicket['status']) => {
        switch (status) {
            case 'open':
                return 'secondary';
            case 'closed':
                return 'default';
            default:
                return 'outline';
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center gap-4 mb-6">
                 <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/support-tickets">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight font-headline">Support Ticket #{ticket.id.slice(0, 8)}</h1>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{ticket.subject}</CardTitle>
                            <CardDescription>
                                Opened on {format(new Date(ticket.createdAt), 'PPpp')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <ScrollArea className="h-[400px] pr-4">
                                <div className="space-y-6">
                                    {messages.map((msg) => (
                                        <div key={msg.id} className={cn("flex items-end gap-2", msg.sender === 'reseller' ? 'justify-start' : 'justify-end')}>
                                            {msg.sender === 'reseller' && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarFallback><User className="h-5 w-5"/></AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className={cn("max-w-md rounded-lg px-4 py-2", msg.sender === 'reseller' ? 'bg-secondary' : 'bg-primary text-primary-foreground')}>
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
                    </Card>
                    
                     {ticket.status === 'open' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Send a Reply</CardTitle>
                            </CardHeader>
                            <form action={formAction} ref={formRef}>
                                <CardContent>
                                    <Textarea name="replyMessage" placeholder="Type your reply here..." rows={5} required />
                                </CardContent>
                                <CardFooter>
                                    <ReplyButton />
                                </CardFooter>
                            </form>
                        </Card>
                    )}
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Ticket Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div>
                                <h4 className="text-sm font-semibold mb-1">Status</h4>
                                <Badge variant={getStatusBadgeVariant(ticket.status)}>
                                    {ticket.status === 'open' ? <Clock className="h-3 w-3 mr-1"/> : <CheckCircle className="h-3 w-3 mr-1"/>}
                                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold mb-1">Reseller</h4>
                                <p className="text-sm text-muted-foreground font-medium">{ticket.resellerName}</p>
                                <p className="text-sm text-muted-foreground">{ticket.resellerEmail}</p>
                                <p className="text-sm text-muted-foreground">{ticket.resellerPhone}</p>
                            </div>
                             <div>
                                <h4 className="text-sm font-semibold mb-1">Created At</h4>
                                <p className="text-sm text-muted-foreground">{format(new Date(ticket.createdAt), 'PPpp')}</p>
                            </div>
                        </CardContent>
                        {ticket.status === 'open' && (
                             <CardFooter>
                                <Button variant="secondary" className="w-full" onClick={onCloseTicket}>
                                    <CheckCircle className="h-4 w-4 mr-2" /> Mark as Closed
                                </Button>
                            </CardFooter>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}
