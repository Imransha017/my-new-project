
'use client';

import { Reseller } from '@/lib/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: Reseller | null;
  login: (userData: Reseller) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isBrowser = typeof window !== 'undefined';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<Reseller | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isBrowser) {
      try {
        const storedUser = localStorage.getItem('resellerUser');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        } else if (!pathname.startsWith('/login') && !pathname.startsWith('/signup') && pathname !== '/') {
            // Redirect to login if no user and not on a public page
            // This is a basic guard, might need refinement based on exact public/private routes
            // router.push('/login');
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem('resellerUser');
      } finally {
        setLoading(false);
      }
    } else {
        setLoading(false);
    }
  }, [pathname, router]);

  const login = (userData: Reseller) => {
    if(isBrowser) {
        localStorage.setItem('resellerUser', JSON.stringify(userData));
    }
    setUser(userData);
  };

  const logout = () => {
    if(isBrowser) {
        localStorage.removeItem('resellerUser');
    }
    setUser(null);
    router.push('/login');
  };


  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {loading ? null : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
