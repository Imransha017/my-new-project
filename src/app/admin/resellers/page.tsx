'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { resellers as initialResellers } from "@/lib/placeholder-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Reseller } from '@/lib/types';

const RESELLERS_STORAGE_KEY = 'resellers';

export default function AdminResellersPage() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
        const storedResellers = localStorage.getItem(RESELLERS_STORAGE_KEY);
        if (storedResellers) {
            setResellers(JSON.parse(storedResellers));
        } else {
            setResellers(initialResellers);
            localStorage.setItem(RESELLERS_STORAGE_KEY, JSON.stringify(initialResellers));
        }
    } catch (error) {
        console.error("Could not access localStorage. Using initial data.");
        setResellers(initialResellers);
    }
  }, []);

  const handleApprove = (id: string) => {
    const updatedResellers = resellers.map(r => r.id === id ? { ...r, status: 'approved' } : r);
    setResellers(updatedResellers);
    try {
        localStorage.setItem(RESELLERS_STORAGE_KEY, JSON.stringify(updatedResellers));
    } catch (error) {
        console.error("Could not save to localStorage.");
    }
  };

  if (!isClient) {
    return null; // Or a loading spinner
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
                  <TableCell>{reseller.memberSince}</TableCell>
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
                          <DropdownMenuItem onClick={() => handleApprove(reseller.id)}>Approve</DropdownMenuItem>
                        )}
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem>Suspend Account</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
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
