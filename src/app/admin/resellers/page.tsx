'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Reseller } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { approveReseller, suspendReseller, deleteReseller } from './actions';
import { useToast } from '@/hooks/use-toast';

async function getResellers(): Promise<Reseller[]> {
  const resellersCol = collection(db, 'resellers');
  const q = query(resellersCol, orderBy('name'));
  const resellerSnapshot = await getDocs(q);
  const resellerList = resellerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reseller));
  return resellerList;
}

export default function AdminResellersPage() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchResellers = async () => {
    setLoading(true);
    try {
      const resellerList = await getResellers();
      setResellers(resellerList);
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

  const handleAction = async (action: (id: string) => Promise<{ success: boolean, message: string }>, id: string, successMessage: string) => {
    const result = await action(id);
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
          <CardTitle>Reseller List</CardTitle>
          <CardDescription>Manage all registered resellers on your platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Avatar</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone Number</TableHead>
                <TableHead>Member Since</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resellers.map((reseller) => (
                <TableRow key={reseller.id}>
                  <TableCell>
                    <Avatar>
                      <AvatarImage src={`https://i.pravatar.cc/150?u=${reseller.id}`} />
                      <AvatarFallback>{reseller.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{reseller.name}</TableCell>
                  <TableCell>{reseller.email}</TableCell>
                  <TableCell>{reseller.phoneNumber}</TableCell>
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
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        {reseller.status === 'pending' && (
                          <DropdownMenuItem onClick={() => handleAction(approveReseller, reseller.id, 'Reseller approved.')}>Approve</DropdownMenuItem>
                        )}
                        {reseller.status === 'approved' && (
                          <DropdownMenuItem onClick={() => handleAction(suspendReseller, reseller.id, 'Reseller suspended.')}>Suspend</DropdownMenuItem>
                        )}
                         {reseller.status === 'suspended' && (
                          <DropdownMenuItem onClick={() => handleAction(approveReseller, reseller.id, 'Reseller re-approved.')}>Re-approve</DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600 focus:text-red-600"
                          onClick={() => handleAction(deleteReseller, reseller.id, 'Reseller deleted.')}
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
