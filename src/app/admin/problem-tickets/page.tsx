
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { MoreHorizontal, MessageSquare } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import type { ProblemTicket } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, Timestamp, updateDoc, doc } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { updateTicketStatus } from './actions';
import Link from 'next/link';

async function getProblemTickets(): Promise<ProblemTicket[]> {
  const ticketsCol = collection(db, 'problemTickets');
  const q = query(ticketsCol, orderBy('createdAt', 'desc'));
  const ticketSnapshot = await getDocs(q);
  const ticketList = ticketSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
      } as ProblemTicket
  });
  return ticketList;
}

export default function AdminProblemTicketsPage() {
  const [tickets, setTickets] = useState<ProblemTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const ticketList = await getProblemTickets();
      setTickets(ticketList);
    } catch (e) {
      console.error("Failed to fetch tickets: ", e);
      toast({
        title: 'Error',
        description: 'Failed to load tickets.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleStatusChange = async (ticketId: string, newStatus: ProblemTicket['status']) => {
    const result = await updateTicketStatus(ticketId, newStatus);
    toast({
      title: result.success ? 'Success' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive'
    });
    if (result.success) {
      fetchTickets();
    }
  };

  const markAsRead = async (ticketId: string) => {
    try {
      await updateDoc(doc(db, 'problemTickets', ticketId), {
        hasUnreadAdminMessage: false
      });
      fetchTickets();
    } catch (error) {
      console.error("Error marking ticket as read:", error);
    }
  };


  if (loading) {
    return <div className="p-8">Loading tickets...</div>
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
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Problem Tickets</h1>
      <Card>
        <CardHeader>
          <CardTitle>Ticket List</CardTitle>
          <CardDescription>Manage all problem tickets from resellers.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reseller</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell>{format(new Date(ticket.createdAt), 'PPp')}</TableCell>
                  <TableCell>
                     <div className="font-medium">{ticket.resellerName}</div>
                     <div className="text-sm text-muted-foreground">{ticket.resellerEmail}</div>
                     <div className="text-sm text-muted-foreground">{ticket.resellerPhone}</div>
                  </TableCell>
                  <TableCell>{ticket.subject}</TableCell>
                  <TableCell>{ticket.orderId ? `#${ticket.orderId.slice(0, 8)}` : 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(ticket.status)}>
                      {ticket.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/problem-tickets/${ticket.id}`} onClick={() => markAsRead(ticket.id)}>
                            {ticket.hasUnreadAdminMessage ? (
                                <MessageSquare className="h-5 w-5 text-blue-500" />
                            ) : (
                                <MessageSquare className="h-5 w-5" />
                            )}
                          </Link>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => handleStatusChange(ticket.id, 'Open')}>Open</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => handleStatusChange(ticket.id, 'In Progress')}>In Progress</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => handleStatusChange(ticket.id, 'Closed')}>Closed</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
