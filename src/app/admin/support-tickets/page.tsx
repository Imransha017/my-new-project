
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import type { SupportTicket } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Eye, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { handleDeleteTicket } from './actions';

async function getSupportTickets(): Promise<SupportTicket[]> {
    const ticketsCol = collection(db, 'support_tickets');
    const q = query(ticketsCol, orderBy('createdAt', 'desc'));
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

export default function SupportTicketsPage() {
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);


    const fetchTickets = async () => {
        setLoading(true);
        try {
            const userTickets = await getSupportTickets();
            setTickets(userTickets);
        } catch (error) {
            console.error("Failed to fetch tickets:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleDeleteClick = (ticketId: string) => {
        setSelectedTicketId(ticketId);
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        if (!selectedTicketId) return;
        const result = await handleDeleteTicket(selectedTicketId);
        toast({
            title: result.success ? 'Success' : 'Error',
            description: result.message,
            variant: result.success ? 'default' : 'destructive',
        });
        if (result.success) {
            fetchTickets();
        }
        setShowDeleteDialog(false);
        setSelectedTicketId(null);
    };

    if (loading) {
        return <div className="p-8">Loading support tickets...</div>;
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
    
    const getStatusBadgeClass = (status: SupportTicket['status']) => {
        switch (status) {
            case 'open': return 'bg-orange-100 text-orange-800';
            case 'closed': return 'bg-green-100 text-green-800';
            default: return '';
        }
    };


    return (
        <>
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Support Tickets</h1>
            <Card>
                <CardHeader>
                    <CardTitle>All Support Tickets</CardTitle>
                    <CardDescription>Manage all support tickets from resellers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Created At</TableHead>
                                <TableHead>Reseller</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        No support tickets found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell>{format(new Date(ticket.createdAt), 'PP')}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{ticket.resellerName}</div>
                                            <div className="text-sm text-muted-foreground">{ticket.resellerEmail}</div>
                                            <div className="text-sm text-muted-foreground">{ticket.resellerPhone}</div>
                                        </TableCell>
                                        <TableCell className="font-medium">{ticket.subject}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(ticket.status)} className={getStatusBadgeClass(ticket.status)}>
                                                {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/support-tickets/${ticket.id}`}>
                                                            View
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onSelect={() => handleDeleteClick(ticket.id)} className="text-red-500">
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this support ticket and all associated messages.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        </>
    );
}
