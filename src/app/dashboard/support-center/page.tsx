
'use client';

import { useState, useEffect, useActionState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import type { SupportTicket } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Eye, PlusCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useFormStatus } from 'react-dom';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleCreateTicket } from './actions';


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

function CreateTicketButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : <>Submit Ticket</>}
        </Button>
    )
}

export default function SupportCenterPage() {
    const { user, loading: authLoading } = useAuth();
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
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

        const fetchTickets = async () => {
            setLoading(true);
            try {
                const userTickets = await getSupportTickets(user.id);
                setTickets(userTickets);
            } catch (error) {
                console.error("Failed to fetch support tickets:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, [user, authLoading, router]);
    
    useEffect(() => {
        if (createState.message && !createState.success) {
            toast({
                title: 'Error',
                description: createState.message,
                variant: 'destructive',
            });
        }
    }, [createState, toast]);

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
    
    const getStatusBadgeClass = (status: SupportTicket['status']) => {
        switch (status) {
            case 'open':
                return 'bg-orange-100 text-orange-800';
            case 'closed':
                return 'bg-green-100 text-green-800';
            default:
                return '';
        }
    };

    if (loading || authLoading) {
        return <div className="p-8">Loading support tickets...</div>;
    }

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8">
                 <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight font-headline">Support Center</h1>
                        <p className="text-muted-foreground">View your support tickets or create a new one.</p>
                    </div>
                    <Button onClick={() => setCreateModalOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create New Ticket
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>My Support Tickets</CardTitle>
                        <CardDescription>Here is a list of all your support tickets.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Ticket ID</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tickets.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            You have not created any support tickets yet.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    tickets.map((ticket) => (
                                        <TableRow key={ticket.id}>
                                            <TableCell>{format(new Date(ticket.createdAt), 'PP')}</TableCell>
                                            <TableCell className="font-mono text-xs">{ticket.id.slice(0,8)}</TableCell>
                                            <TableCell>{ticket.subject}</TableCell>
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
             <Dialog open={isCreateModalOpen} onOpenChange={setCreateModalOpen}>
                <DialogContent>
                    <form action={formAction} ref={formRef} onSubmit={() => {
                        // The form will be redirected on success, no need to close modal
                    }}>
                        <DialogHeader>
                            <DialogTitle>Create a New Support Ticket</DialogTitle>
                            <DialogDescription>
                                Fill out the form below and our support team will get back to you as soon as possible.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="subject">Subject</Label>
                                <Input id="subject" name="subject" placeholder="e.g., Issue with my order" required />
                                {createState?.issues?.subject && <p className="text-sm text-red-500">{createState.issues.subject[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="message">Message</Label>
                                <Textarea id="message" name="message" placeholder="Please describe your issue in detail..." rows={6} required />
                                {createState?.issues?.message && <p className="text-sm text-red-500">{createState.issues.message[0]}</p>}
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancel</Button>
                            </DialogClose>
                            <CreateTicketButton />
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
