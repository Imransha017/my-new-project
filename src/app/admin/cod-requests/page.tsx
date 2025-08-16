
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CodRequest } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { approveCodRequest, rejectCodRequest } from './actions';
import { Check, XCircle } from 'lucide-react';

async function getCodRequests(): Promise<CodRequest[]> {
  const requestsCol = collection(db, 'cod_requests');
  const q = query(requestsCol, orderBy('requestDate', 'desc'));
  const requestSnapshot = await getDocs(q);
  const requestList = requestSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          requestDate: data.requestDate instanceof Timestamp ? data.requestDate.toDate() : new Date(),
      } as CodRequest
  });
  return requestList;
}

export default function AdminCodRequestsPage() {
  const [requests, setRequests] = useState<CodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const requestList = await getCodRequests();
      setRequests(requestList);
    } catch (e) {
      console.error("Failed to fetch COD requests: ", e);
      toast({
        title: 'Error',
        description: 'Failed to load COD requests.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (action: (requestId: string, resellerId: string) => Promise<{ success: boolean, message: string }>, requestId: string, resellerId: string) => {
    const result = await action(requestId, resellerId);
    toast({
      title: result.success ? 'Success' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive'
    });
    if (result.success) {
      fetchRequests();
    }
  };

  if (loading) {
    return <div className="p-8">Loading COD requests...</div>
  }

  const getStatusBadgeVariant = (status: CodRequest['status']) => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'completed':
        return 'default';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

   const getStatusBadgeClass = (status: CodRequest['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return '';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">COD Activation Requests</h1>
      <Card>
        <CardHeader>
          <CardTitle>Request List</CardTitle>
          <CardDescription>Manage all COD activation requests from resellers.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request Date</TableHead>
                <TableHead>Reseller</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Payment Number</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>{format(new Date(request.requestDate), 'PPp')}</TableCell>
                  <TableCell>
                     <div className="font-medium">{request.resellerName}</div>
                     <div className="text-sm text-muted-foreground">{request.resellerEmail}</div>
                  </TableCell>
                  <TableCell className="font-medium">৳{request.amount.toFixed(2)}</TableCell>
                  <TableCell>{request.paymentDetails.method}</TableCell>
                  <TableCell className="font-mono text-xs">{request.paymentDetails.transactionId}</TableCell>
                  <TableCell>{request.paymentDetails.number}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(request.status)} className={getStatusBadgeClass(request.status)}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {request.status === 'pending' ? (
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => handleAction(approveCodRequest, request.id, request.resellerId)}>
                                <Check className="mr-2 h-4 w-4" /> Approve
                            </Button>
                             <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleAction(rejectCodRequest, request.id, request.resellerId)}>
                                <XCircle className="mr-2 h-4 w-4" /> Reject
                            </Button>
                        </div>
                    ) : null}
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
