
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
import { approveCodRequest, rejectCodRequest, handleDeleteCodRequest } from './actions';
import { Check, MoreHorizontal, XCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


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
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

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

  const handleAction = async (action: (...args: any[]) => Promise<{ success: boolean, message: string }>, ...args: any[]) => {
    const result = await action(...args);
    toast({
      title: result.success ? 'Success' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive'
    });
    if (result.success) {
      fetchRequests();
    }
  };
  
  const handleDeleteClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!selectedRequestId) return;
    await handleAction(handleDeleteCodRequest, selectedRequestId);
    setShowDeleteDialog(false);
    setSelectedRequestId(null);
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
    <>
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
                    <div className="flex items-center gap-2">
                      {request.status === 'pending' ? (
                          <>
                              <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => handleAction(approveCodRequest, request.id, request.resellerId)}>
                                  <Check className="mr-2 h-4 w-4" /> Approve
                              </Button>
                               <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleAction(rejectCodRequest, request.id)}>
                                  <XCircle className="mr-2 h-4 w-4" /> Reject
                              </Button>
                          </>
                      ) : null}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => handleDeleteClick(request.id)} className="text-red-500">
                                Delete
                            </DropdownMenuItem>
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
    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete this COD request.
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
