'use client';

import { useState, createContext, useContext, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
} from '@/components/ui/sidebar';
import Logo from '@/components/shared/Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Package, Users, Settings, LogOut } from 'lucide-react';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/resellers', label: 'Resellers', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

interface AuthContextType {
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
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
  }, [router, pathname]);

  const logout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAuthenticated(false);
    router.push('/login');
  };

  const authContextValue = { isAuthenticated, logout };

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
        <AuthenticatedAdminLayout>
            {children}
        </AuthenticatedAdminLayout>
    </AuthProvider>
  );
}

const AuthenticatedAdminLayout = ({ children }: { children: React.ReactNode}) => {
    const pathname = usePathname();
    const { isAuthenticated, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated && pathname.startsWith('/admin')) {
            router.push('/login');
        }
    }, [isAuthenticated, pathname, router]);

    if (!isAuthenticated && pathname.startsWith('/admin')) {
        return null;
    }
    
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
                            isActive={pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin')}
                            tooltip={item.label}
                        >
                            <Link href={item.href}>
                            <item.icon className="h-5 w-5" />
                            <span>{item.label}</span>
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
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