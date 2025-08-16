
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { SupportTicket } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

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
      } as SupportTicket
  });
}

export default function AdminSupportTicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const ticketList = await getSupportTickets();
        setTickets(ticketList);
      } catch (e) {
        console.error("Failed to fetch support tickets: ", e);
        toast({
          title: 'Error',
          description: 'Failed to load support tickets.',
          variant: 'destructive'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [toast]);

  if (loading) {
    return <div className="p-8">Loading support tickets...</div>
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
      case 'open':
        return 'bg-orange-100 text-orange-800';
      case 'closed':
        return 'bg-green-100 text-green-800';
      default:
        return '';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Support Tickets</h1>
      <Card>
        <CardHeader>
          <CardTitle>Ticket List</CardTitle>
          <CardDescription>Manage all support tickets from resellers.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Created At</TableHead>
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
                  </TableCell>
                  <TableCell className="font-medium">{ticket.subject}</TableCell>
                  <TableCell className="font-mono text-xs">{ticket.orderId ? ticket.orderId.slice(0, 8) : 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(ticket.status)} className={getStatusBadgeClass(ticket.status)}>
                      {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/support-tickets/${ticket.id}`}>
                        <Eye className="mr-2 h-4 w-4" /> View
                      </Link>
                    </Button>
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
