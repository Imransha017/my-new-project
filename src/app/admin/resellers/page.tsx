
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal, Search, LayoutDashboard, User, History, ShoppingCart, Truck } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Reseller, Order, Withdrawal } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { approveReseller, suspendReseller, deleteReseller, toggleCashOnDelivery } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import Link from 'next/link';


type ResellerWithBalance = Reseller & { currentBalance: number };

async function getResellersWithBalance(): Promise<ResellerWithBalance[]> {
    const resellersCol = collection(db, 'resellers');
    const q = query(resellersCol, orderBy('name'));
    const resellerSnapshot = await getDocs(q);
    const resellers = resellerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reseller));

    const ordersSnapshot = await getDocs(collection(db, 'orders'));
    const withdrawalsSnapshot = await getDocs(collection(db, 'withdrawals'));

    const orders = ordersSnapshot.docs.map(doc => doc.data() as Order);
    const withdrawals = withdrawalsSnapshot.docs.map(doc => doc.data() as Withdrawal);

    const resellersWithBalance = resellers.map(reseller => {
        const resellerOrders = orders.filter(o => o.resellerId === reseller.id);
        const resellerWithdrawals = withdrawals.filter(w => w.resellerId === reseller.id);

        let totalProfit = 0;
        let totalDeductions = 0;

        resellerOrders.forEach(order => {
            if (order.status === 'Delivered') {
                totalProfit += order.profit;
            } else if (order.status === 'Cancelled') {
                totalDeductions += order.courierCharge;
            }
        });

        const totalWithdrawn = resellerWithdrawals.reduce((sum, w) => {
            if (w.status === 'completed' || w.status === 'pending') {
                return sum + w.amount;
            }
            return sum;
        }, 0);

        const currentBalance = totalProfit - totalWithdrawn - totalDeductions;
        return { ...reseller, currentBalance };
    });

    return resellersWithBalance;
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
                  <TableCell>
                     <div className="font-medium">{reseller.name}</div>
                     <div className="text-sm text-muted-foreground">{reseller.email}</div>
                     <div className="text-sm text-muted-foreground">{reseller.phoneNumber}</div>
                  </TableCell>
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
                        <DropdownMenuItem asChild>
                            <Link href={`/dashboard?viewAsReseller=${reseller.id}`}>
                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                Dashboard
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/dashboard/profile?viewAsReseller=${reseller.id}`}>
                                <User className="mr-2 h-4 w-4" />
                                Profile
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/dashboard/money-history?viewAsReseller=${reseller.id}`}>
                                <History className="mr-2 h-4 w-4" />
                                Withdrawal History
                            </Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild>
                            <Link href={`/dashboard/cart?viewAsReseller=${reseller.id}`}>
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Cart List
                            </Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild>
                            <Link href={`/dashboard/my-orders?viewAsReseller=${reseller.id}`}>
                                <History className="mr-2 h-4 w-4" />
                                Order History
                            </Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild>
                            <Link href={`/dashboard/activate-cod?viewAsReseller=${reseller.id}`}>
                                <Truck className="mr-2 h-4 w-4" />
                                Activate COD
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600 focus:text-red-600"
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this reseller and all their data? This action cannot be undone.')) {
                                handleAction(deleteReseller, reseller.id)
                            }
                           }}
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
