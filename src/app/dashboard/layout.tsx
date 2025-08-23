
'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import Logo from '@/components/shared/Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Settings, LogOut, Package, ShoppingCart, Landmark, History, User, BookText, Truck, X, Home, AlertTriangle, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CartProvider, useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { MenuItemStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';


const initialMenuItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/cart', label: 'Cart List', icon: ShoppingCart, isCart: true },
  { href: '/dashboard/my-orders', label: 'Order History', icon: History },
  { href: '/dashboard/withdraw-money', label: 'Withdraw Money', icon: Landmark },
  { href: '/dashboard/money-history', label: 'Money History', icon: BookText },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/activate-cod', label: 'Activate Cash on Delivery', icon: Truck },
  { href: '/dashboard/problem-center', label: 'Problem Center', icon: AlertTriangle },
  { href: '/dashboard/support-center', label: 'Support Center', icon: LifeBuoy },
];

function ResellerDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, viewingAsReseller, logout } = useAuth();
  const { items } = useCart();
  const { toast } = useToast();
  const [menuStatuses, setMenuStatuses] = useState<MenuItemStatus>({});

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'resellerMenuItems');
    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const statuses = docSnap.data() as MenuItemStatus;
        const completeStatuses = initialMenuItems.reduce((acc, item) => {
            acc[item.href] = statuses[item.href] !== false; // Default to true
            return acc;
        }, {} as MenuItemStatus);
        setMenuStatuses(completeStatuses);
      } else {
        const allEnabled = initialMenuItems.reduce((acc, item) => ({ ...acc, [item.href]: true }), {});
        setMenuStatuses(allEnabled);
      }
    }, (error) => {
      console.error("Error fetching menu item statuses:", error);
      const allEnabled = initialMenuItems.reduce((acc, item) => ({ ...acc, [item.href]: true }), {});
      setMenuStatuses(allEnabled);
    });

    return () => unsubscribe();
  }, []);
  
  const handleMenuClick = (e: React.MouseEvent, isEnabled: boolean) => {
    if (!isEnabled) {
      e.preventDefault();
      toast({
        title: 'ফিচারটি বন্ধ আছে',
        description: 'এই ফিচারটি বর্তমানে অ্যাডমিন দ্বারা বন্ধ করা হয়েছে।',
        variant: 'destructive',
      });
    }
  };

  const getMenuItemHref = (href: string) => {
    if (viewingAsReseller) {
      const viewAsParam = searchParams.get('viewAsReseller');
      return `${href}?viewAsReseller=${viewAsParam}`;
    }
    return href;
  }

  return (
    <>
    {viewingAsReseller && (
      <div className="bg-yellow-400 text-black py-2 px-4 text-center text-sm font-semibold flex items-center justify-center gap-4">
        <p>You are currently viewing as {user?.name}.</p>
        <Button size="sm" variant="secondary" onClick={() => router.push('/admin/resellers')} className="h-7">
          <X className="mr-2 h-4 w-4"/>
          Exit View
        </Button>
      </div>
    )}
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center justify-between group-data-[collapsible=icon]:justify-center">
              <div className="group-data-[collapsible=icon]:hidden">
                <Logo />
              </div>
              <SidebarTrigger />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {initialMenuItems.map((item) => {
                const isEnabled = menuStatuses[item.href] !== false;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')}
                      tooltip={item.label}
                      disabled={!isEnabled}
                      className={!isEnabled ? 'opacity-50 cursor-not-allowed' : ''}
                    >
                      <Link href={getMenuItemHref(item.href)} onClick={(e) => handleMenuClick(e, isEnabled)}>
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                         {item.isCart && items.length > 0 && <SidebarMenuBadge>{items.length}</SidebarMenuBadge>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:items-center">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center">
              <Avatar className="h-8 w-8">
                <AvatarImage src={`https://i.pravatar.cc/150?u=${user?.id}`} />
                <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold">{user?.name}</span>
                <span className="text-xs text-muted-foreground">{viewingAsReseller ? 'Viewing as Reseller' : 'Reseller'}</span>
              </div>
            </div>
             {viewingAsReseller ? (
                <Button variant="ghost" className="w-full justify-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:aspect-square" onClick={() => router.push('/admin')}>
                  <Home className="h-5 w-5 group-data-[collapsible=icon]:m-0 mr-2" />
                  <span className="group-data-[collapsible=icon]:hidden">Admin Home</span>
                </Button>
              ) : (
                <Button variant="ghost" className="w-full justify-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:aspect-square" onClick={logout}>
                  <LogOut className="h-5 w-5 group-data-[collapsible=icon]:m-0 mr-2" />
                  <span className="group-data-[collapsible=icon]:hidden">Logout</span>
                </Button>
              )}
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 bg-background">{children}</main>
      </div>
    </SidebarProvider>
    </>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
      <CartProvider>
        <ResellerDashboardLayout>
          {children}
        </ResellerDashboardLayout>
      </CartProvider>
  );
}
