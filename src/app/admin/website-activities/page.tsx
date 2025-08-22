
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { MenuItemStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { updateMenuItemStatus } from './actions';
import { LayoutDashboard, Package, ShoppingCart, History, Landmark, BookText, User, Truck, LifeBuoy, AlertTriangle, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

const resellerMenuItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/cart', label: 'Cart List', icon: ShoppingCart },
  { href: '/dashboard/my-orders', label: 'Order History', icon: History },
  { href: '/dashboard/withdraw-money', label: 'Withdraw Money', icon: Landmark },
  { href: '/dashboard/money-history', label: 'Money History', icon: BookText },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/activate-cod', label: 'Activate Cash on Delivery', icon: Truck },
  { href: '/dashboard/problem-center', label: 'Problem Center', icon: AlertTriangle },
  { href: '/dashboard/support-center', label: 'Support Center', icon: LifeBuoy },
];

async function getMenuItemStatuses(): Promise<MenuItemStatus> {
    const settingsRef = doc(db, 'settings', 'resellerMenuItems');
    const docSnap = await getDoc(settingsRef);
    if (docSnap.exists()) {
        return docSnap.data() as MenuItemStatus;
    }
    // Default to all enabled if not set
    return resellerMenuItems.reduce((acc, item) => ({ ...acc, [item.href]: true }), {});
}

export default function WebsiteActivitiesPage() {
  const [statuses, setStatuses] = useState<MenuItemStatus>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchStatuses = async () => {
    setLoading(true);
    const currentStatuses = await getMenuItemStatuses();
    
    // Ensure all menu items have a status, default to true if not present
    const completeStatuses = resellerMenuItems.reduce((acc, item) => {
        acc[item.href] = currentStatuses[item.href] !== false; // Default to true
        return acc;
    }, {} as MenuItemStatus);

    setStatuses(completeStatuses);
    setLoading(false);
  };

  useEffect(() => {
    fetchStatuses();
  }, []);

  const handleStatusChange = async (href: string, newStatus: boolean) => {
    // Optimistic update
    setStatuses(prev => ({...prev, [href]: newStatus}));

    const result = await updateMenuItemStatus(href, newStatus);
    if (!result.success) {
      // Revert on failure
      setStatuses(prev => ({...prev, [href]: !newStatus}));
      toast({
        title: 'Error',
        description: result.message,
        variant: 'destructive',
      });
    } else {
        toast({
            title: 'Success',
            description: `Successfully ${newStatus ? 'enabled' : 'disabled'} ${resellerMenuItems.find(i => i.href === href)?.label}.`,
        });
    }
  };

  const handleEnableAll = async () => {
    const allEnabled = resellerMenuItems.reduce((acc, item) => {
        acc[item.href] = true;
        return acc;
    }, {} as MenuItemStatus);
    
    setStatuses(allEnabled);

    for (const item of resellerMenuItems) {
        // We can call the action for each, or create a new batch action.
        // For simplicity, let's call them individually. The UI is already updated.
        await updateMenuItemStatus(item.href, true);
    }
    
     toast({
        title: 'Success',
        description: 'All menu items have been enabled.',
    });
  };

  if (loading) {
    return <div className="p-8">Loading settings...</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Website Activities</h1>
      <Card>
        <CardHeader className="flex flex-row justify-between items-start">
          <div>
            <CardTitle>Manage Reseller Dashboard Menu</CardTitle>
            <CardDescription>Enable or disable menu items shown to all resellers.</CardDescription>
          </div>
          <Button onClick={handleEnableAll}>
             <CheckSquare className="mr-2 h-4 w-4" />
             Enable All
          </Button>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resellerMenuItems.map((item) => (
            <div key={item.href} className="flex items-center justify-between space-x-2 rounded-lg border p-4">
              <Label htmlFor={item.href} className="flex flex-col space-y-1">
                <span className="font-semibold">{item.label}</span>
                <span className="text-xs font-normal leading-snug text-muted-foreground">
                  {`Control the visibility of the ${item.label} page.`}
                </span>
              </Label>
              <Switch
                id={item.href}
                checked={statuses[item.href]}
                onCheckedChange={(checked) => handleStatusChange(item.href, checked)}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
