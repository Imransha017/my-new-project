
'use client';

import { Reseller } from '@/lib/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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

  useEffect(() => {
    if (isBrowser) {
      try {
        const storedUser = localStorage.getItem('resellerUser');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem('resellerUser');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData: Reseller) => {
    setUser(userData);
    if(isBrowser) {
        localStorage.setItem('resellerUser', JSON.stringify(userData));
    }
  };

  const logout = () => {
    setUser(null);
    if(isBrowser) {
        localStorage.removeItem('resellerUser');
    }
  };


  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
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
