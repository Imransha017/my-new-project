
'use client';

import { useState, createContext, useContext, useEffect, ReactNode, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarSeparator,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import Logo from '@/components/shared/Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Package, Users, Settings, LogOut, ShoppingCart, Landmark, Megaphone, CheckSquare, Network, MessageSquare } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { NotificationCounts } from '@/lib/types';


const menuItemsConfig = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart, notificationKey: 'orders' },
  { href: '/admin/resellers', label: 'Resellers', icon: Users, notificationKey: 'resellers' },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: Landmark, notificationKey: 'withdrawals' },
  { href: '/admin/announcement', label: 'Announcement', icon: Megaphone },
  { href: '/admin/cod-requests', label: 'COD Requests', icon: CheckSquare, notificationKey: 'codRequests' },
  { href: '/admin/problem-tickets', label: 'Problem Tickets', icon: MessageSquare, notificationKey: 'problemTickets' },
  { href: '/admin/website-activities', label: 'Website Activities', icon: Network },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

// --- Notification Context ---
const NotificationContext = createContext<{
  counts: NotificationCounts;
  clearNotifications: (key: keyof NotificationCounts) => void;
} | null>(null);

const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [counts, setCounts] = useState<NotificationCounts>({
    orders: 0,
    resellers: 0,
    withdrawals: 0,
    codRequests: 0,
    problemTickets: 0,
  });

  useEffect(() => {
    const queries = {
      orders: query(collection(db, 'orders'), where('status', '==', 'Pending')),
      resellers: query(collection(db, 'resellers'), where('status', '==', 'pending')),
      withdrawals: query(collection(db, 'withdrawals'), where('status', '==', 'pending')),
      codRequests: query(collection(db, 'cod_requests'), where('status', '==', 'pending')),
      problemTickets: query(collection(db, 'problemTickets'), where('hasUnreadAdminMessage', '==', true)),
    };

    const unsubscribes = Object.entries(queries).map(([key, q]) => {
      return onSnapshot(q, (snapshot) => {
        setCounts((prevCounts) => ({
          ...prevCounts,
          [key]: snapshot.size,
        }));
      });
    });

    return () => unsubscribes.forEach((unsub) => unsub());
  }, []);

  const clearNotifications = useCallback((key: keyof NotificationCounts) => {
    // This is a client-side only 'seen' state. The actual data is not modified.
    // The count will reappear on next data fetch if items are still pending.
    // A more robust solution might use local storage or a 'seen' flag in the database.
  }, []);

  return (
    <NotificationContext.Provider value={{ counts, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};


// --- Auth Context ---
interface AuthContextType {
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const session = sessionStorage.getItem('admin_authenticated');
    if (session) {
      setIsAuthenticated(true);
    } else {
      if (pathname.startsWith('/admin')) {
        router.push('/login');
      }
    }
    setLoading(false);
  }, [router, pathname]);

  const logout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAuthenticated(false);
    router.push('/login');
  };

  const authContextValue = { isAuthenticated, logout };

  if (loading) {
    return null; // or a loading spinner
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AuthenticatedAdminLayout>
            {children}
        </AuthenticatedAdminLayout>
      </NotificationProvider>
    </AuthProvider>
  );
}

const AuthenticatedAdminLayout = ({ children }: { children: React.ReactNode}) => {
    const pathname = usePathname();
    const { isAuthenticated, logout } = useAuth();
    const { counts, clearNotifications } = useNotifications();

    useEffect(() => {
        const activeItem = menuItemsConfig.find(item => pathname.startsWith(item.href) && item.notificationKey);
        if (activeItem && activeItem.notificationKey) {
            clearNotifications(activeItem.notificationKey as keyof NotificationCounts);
        }
    }, [pathname, clearNotifications]);
    
    if (!isAuthenticated) {
        return null;
    }
    
    return (
        <SidebarProvider>
            <div className="flex min-h-screen">
                <Sidebar>
                <SidebarContent>
                    <div className="flex items-center justify-between p-2 group-data-[collapsible=icon]:justify-center">
                        <div className="group-data-[collapsible=icon]:hidden">
                            <Logo />
                        </div>
                        <SidebarTrigger />
                    </div>
                    <SidebarSeparator />
                    <SidebarMenu>
                    {menuItemsConfig.map((item) => {
                      const count = item.notificationKey ? counts[item.notificationKey as keyof NotificationCounts] : 0;
                      const hasNotification = count > 0;
                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                              asChild
                              isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin')}
                              tooltip={item.label}
                              variant={hasNotification ? 'destructive' : 'default'}
                          >
                              <Link href={item.href}>
                              <item.icon className="h-5 w-5" />
                              <span>{item.label}</span>
                              {hasNotification && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                              </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                    </SidebarMenu>
                </SidebarContent>
                <SidebarFooter className="group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:items-center">
                    <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src="https://i.pravatar.cc/150?u=admin" />
                        <AvatarFallback>A</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                        <span className="text-sm font-semibold">Admin User</span>
                        <span className="text-xs text-muted-foreground">emransha952@gmail.com</span>
                    </div>
                    </div>
                    <Button variant="ghost" className="w-full justify-start group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:aspect-square" onClick={logout}>
                    <LogOut className="h-5 w-5 group-data-[collapsible=icon]:m-0 mr-2" />
                    <span className="group-data-[collapsible=icon]:hidden">Logout</span>
                    </Button>
                </SidebarFooter>
                </Sidebar>
                <main className="flex-1 bg-background">{children}</main>
            </div>
        </SidebarProvider>
    );
}

