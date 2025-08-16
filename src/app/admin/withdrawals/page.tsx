
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Withdrawal } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { approveWithdrawal, rejectWithdrawal, handleDeleteWithdrawal } from './actions';
import { Check, MoreHorizontal, XCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


async function getWithdrawals(): Promise<Withdrawal[]> {
  const withdrawalsCol = collection(db, 'withdrawals');
  const q = query(withdrawalsCol, orderBy('requestDate', 'desc'));
  const withdrawalSnapshot = await getDocs(q);
  const withdrawalList = withdrawalSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          requestDate: data.requestDate instanceof Timestamp ? data.requestDate.toDate() : new Date(),
      } as Withdrawal
  });
  return withdrawalList;
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedWithdrawalId, setSelectedWithdrawalId] = useState<string | null>(null);

  const fetchWithdrawals = async () => {
    setLoading(true);
    try {
      const withdrawalList = await getWithdrawals();
      setWithdrawals(withdrawalList);
    } catch (e) {
      console.error("Failed to fetch withdrawals: ", e);
      toast({
        title: 'Error',
        description: 'Failed to load withdrawal requests.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleAction = async (action: (id: string) => Promise<{ success: boolean, message: string }>, id: string) => {
    const result = await action(id);
    toast({
      title: result.success ? 'Success' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive'
    });
    if (result.success) {
      fetchWithdrawals();
    }
  };

  const handleDeleteClick = (withdrawalId: string) => {
    setSelectedWithdrawalId(withdrawalId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!selectedWithdrawalId) return;
    await handleAction(handleDeleteWithdrawal, selectedWithdrawalId);
    setShowDeleteDialog(false);
    setSelectedWithdrawalId(null);
  };

  if (loading) {
    return <div className="p-8">Loading withdrawal requests...</div>
  }

  const getStatusBadgeVariant = (status: Withdrawal['status']) => {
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

   const getStatusBadgeClass = (status: Withdrawal['status']) => {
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
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Withdrawal Requests</h1>
      <Card>
        <CardHeader>
          <CardTitle>Withdrawal List</CardTitle>
          <CardDescription>Manage all withdrawal requests from resellers.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request Date</TableHead>
                <TableHead>Reseller</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead>Payment Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {withdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.id}>
                  <TableCell>{format(new Date(withdrawal.requestDate), 'PPp')}</TableCell>
                  <TableCell>
                     <div className="font-medium">{withdrawal.resellerName}</div>
                     <div className="text-sm text-muted-foreground">{withdrawal.resellerEmail}</div>
                  </TableCell>
                  <TableCell className="font-medium">৳{withdrawal.amount.toFixed(2)}</TableCell>
                  <TableCell>{withdrawal.paymentMethod}</TableCell>
                   <TableCell>
                    {Object.entries(withdrawal.paymentDetails).map(([key, value]) => (
                      <div key={key} className="text-xs">
                        <span className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}: </span>
                        {value}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(withdrawal.status)} className={getStatusBadgeClass(withdrawal.status)}>
                      {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {withdrawal.status === 'pending' ? (
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => handleAction(approveWithdrawal, withdrawal.id)}>
                                <Check className="mr-2 h-4 w-4" /> Approve
                            </Button>
                             <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleAction(rejectWithdrawal, withdrawal.id)}>
                                <XCircle className="mr-2 h-4 w-4" /> Reject
                            </Button>
                        </div>
                    ) : null}
                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                          <DropdownMenuItem onSelect={() => handleDeleteClick(withdrawal.id)} className="text-red-500">
                              Delete
                          </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
              This action cannot be undone. This will permanently delete this withdrawal request.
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
