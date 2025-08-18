
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
import { LayoutDashboard, Settings, LogOut, Package, ShoppingCart, Landmark, History, User, BookText, Truck, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CartProvider, useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { MenuItemStatus } from '@/lib/types';


const initialMenuItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/cart', label: 'Cart List', icon: ShoppingCart, isCart: true },
  { href: '/dashboard/my-orders', label: 'Order History', icon: History },
  { href: '/dashboard/withdraw-money', label: 'Withdraw Money', icon: Landmark },
  { href: '/dashboard/money-history', label: 'Money History', icon: BookText },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/activate-cod', label: 'Activate Cash on Delivery', icon: Truck },
  { href: '/dashboard/support-center', label: 'Support Center', icon: LifeBuoy },
];

function ResellerDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { items } = useCart();
  const [menuItems, setMenuItems] = useState(initialMenuItems);

  useEffect(() => {
    async function fetchMenuItemStatuses() {
      try {
        const settingsRef = doc(db, 'settings', 'resellerMenuItems');
        const docSnap = await getDoc(settingsRef);
        if (docSnap.exists()) {
          const statuses = docSnap.data() as MenuItemStatus;
          const visibleItems = initialMenuItems.filter(item => statuses[item.href] !== false); // Default to true if undefined
          setMenuItems(visibleItems);
        } else {
          // If no settings doc, show all items by default
          setMenuItems(initialMenuItems);
        }
      } catch (error) {
        console.error("Error fetching menu item statuses:", error);
        // Fallback to all items on error
        setMenuItems(initialMenuItems);
      }
    }
    fetchMenuItemStatuses();
  }, []);

  return (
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
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                       {item.isCart && items.length > 0 && <SidebarMenuBadge>{items.length}</SidebarMenuBadge>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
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
                <span className="text-xs text-muted-foreground">Reseller</span>
              </div>
            </div>
            <Button variant="ghost" className="w-full justify-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:aspect-square">
              <LogOut className="h-5 w-5 group-data-[collapsible=icon]:m-0 mr-2" />
              <span className="group-data-[collapsible=icon]:hidden">Logout</span>
            </Button>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 bg-background">{children}</main>
      </div>
    </SidebarProvider>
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
