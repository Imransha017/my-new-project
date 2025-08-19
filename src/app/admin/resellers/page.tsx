
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal, Search } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Order, Reseller, Withdrawal } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { approveReseller, suspendReseller, deleteReseller, toggleCashOnDelivery } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

type ResellerWithBalance = Reseller & { currentBalance: number };

async function getResellersWithBalance(): Promise<ResellerWithBalance[]> {
    const resellersCol = collection(db, 'resellers');
    const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const [resellerSnapshot, allOrdersSnapshot, allWithdrawalsSnapshot] = await Promise.all([
        getDocs(query(resellersCol, orderBy('name'))),
        getDocs(query(ordersCol)), // Fetch all orders to calculate balance correctly
        getDocs(query(withdrawalsCol)) // Get all withdrawals
    ]);

    const resellers = resellerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reseller));
    const allOrders = allOrdersSnapshot.docs.map(doc => doc.data() as Order);
    const allWithdrawals = allWithdrawalsSnapshot.docs.map(doc => doc.data() as Withdrawal);

    // Group orders and withdrawals by reseller ID for efficient calculation
    const ordersByReseller = allOrders.reduce((acc, order) => {
        if (!acc[order.resellerId]) {
            acc[order.resellerId] = [];
        }
        acc[order.resellerId].push(order);
        return acc;
    }, {} as Record<string, Order[]>);

    const withdrawalsByReseller = allWithdrawals.reduce((acc, withdrawal) => {
        if (!acc[withdrawal.resellerId]) {
            acc[withdrawal.resellerId] = [];
        }
        acc[withdrawal.resellerId].push(withdrawal);
        return acc;
    }, {} as Record<string, Withdrawal[]>);


    return resellers.map(reseller => {
        const resellerOrders = ordersByReseller[reseller.id] || [];
        const resellerWithdrawals = withdrawalsByReseller[reseller.id] || [];
        
        let totalProfit = 0;
        let totalDeductions = 0;

        resellerOrders.forEach(order => {
            if (order.status === 'Delivered') {
                totalProfit += order.profit;
            } else if (order.status === 'Cancelled' || order.status === 'Returned') {
                totalDeductions += order.courierCharge;
            }
        });

        const totalWithdrawn = resellerWithdrawals.reduce((sum, withdrawal) => {
             if (withdrawal.status === 'completed' || withdrawal.status === 'pending') {
                return sum + withdrawal.amount;
            }
            return sum;
        }, 0);

        const currentBalance = totalProfit - totalWithdrawn - totalDeductions;

        return {
            ...reseller,
            currentBalance
        };
    });
}

export default function AdminResellersPage() {
  const [resellers, setResellers] = useState<ResellerWithBalance[]>([]);
  const [filteredResellers, setFilteredResellers] = useState<ResellerWithBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const fetchResellers = async () => {
    setLoading(true);
    try {
      const resellerList = await getResellersWithBalance();
      setResellers(resellerList);
      setFilteredResellers(resellerList);
    } catch (e) {
      console.error("Failed to fetch resellers: ", e);
      toast({
        title: 'Error',
        description: 'Failed to load resellers.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResellers();
  }, []);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = resellers.filter(reseller =>
      reseller.id.toLowerCase().includes(lowercasedFilter) ||
      reseller.name.toLowerCase().includes(lowercasedFilter) ||
      reseller.email.toLowerCase().includes(lowercasedFilter) ||
      reseller.phoneNumber.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredResellers(filtered);
  }, [searchTerm, resellers]);

  const handleAction = async (action: (id: string, ...args: any[]) => Promise<{ success: boolean, message: string }>, id: string, ...args: any[]) => {
    const result = await action(id, ...args);
    toast({
      title: result.success ? 'Success' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive'
    });
    if (result.success) {
      fetchResellers();
    }
  };

  if (loading) {
    return <div className="p-8">Loading resellers...</div>
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Resellers</h1>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Reseller List</CardTitle>
              <CardDescription>Manage all registered resellers on your platform.</CardDescription>
            </div>
            <div className="w-full max-w-md">
               <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by Name, Email, Phone, or ID..."
                  className="pl-10 h-11"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reseller ID</TableHead>
                <TableHead className="w-[80px]">Avatar</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Current Balance</TableHead>
                <TableHead>Member Since</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>COD Status</TableHead>
                <TableHead className="w-[50px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResellers.map((reseller) => (
                <TableRow key={reseller.id}>
                  <TableCell className="font-mono text-xs">{reseller.id}</TableCell>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={`https://i.pravatar.cc/150?u=${reseller.id}`} />
                      <AvatarFallback>{reseller.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{reseller.name}</TableCell>
                  <TableCell>{reseller.email}</TableCell>
                  <TableCell>{reseller.phoneNumber}</TableCell>
                   <TableCell className="font-medium">৳{reseller.currentBalance.toFixed(2)}</TableCell>
                  <TableCell>{new Date(reseller.memberSince).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        reseller.status === 'approved'
                          ? 'default'
                          : reseller.status === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className={reseller.status === 'approved' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {reseller.status.charAt(0).toUpperCase() + reseller.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     <Badge variant={reseller.cashOnDeliveryActive ? 'default' : 'secondary'} className={reseller.cashOnDeliveryActive ? 'bg-green-100 text-green-800' : ''}>
                        {reseller.cashOnDeliveryActive ? 'Active' : 'Inactive'}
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
                        {reseller.status === 'pending' && (
                          <DropdownMenuItem onClick={() => handleAction(approveReseller, reseller.id)}>Approve</DropdownMenuItem>
                        )}
                        {reseller.status === 'approved' && (
                          <DropdownMenuItem onClick={() => handleAction(suspendReseller, reseller.id)}>Suspend</DropdownMenuItem>
                        )}
                         {reseller.status === 'suspended' && (
                          <DropdownMenuItem onClick={() => handleAction(approveReseller, reseller.id)}>Re-approve</DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleAction(toggleCashOnDelivery, reseller.id, !!reseller.cashOnDeliveryActive)}>
                          {reseller.cashOnDeliveryActive ? 'Deactivate COD' : 'Activate COD'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600 focus:text-red-600"
                          onClick={() => handleAction(deleteReseller, reseller.id)}
                        >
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
  );
}

    