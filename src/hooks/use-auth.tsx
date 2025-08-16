
'use client';

import { Reseller } from '@/lib/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, onSnapshot } from 'firebase/firestore';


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
    // This effect handles user state persistence from localStorage
    if (isBrowser) {
      try {
        const storedUser = localStorage.getItem('resellerUser');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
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
  }, []);

  useEffect(() => {
    // This effect handles realtime updates to the user's data from Firestore
    if (user) {
        const unsub = onSnapshot(doc(db, "resellers", user.id), (doc) => {
            if (doc.exists()) {
                const updatedUserData = { id: doc.id, ...doc.data() } as Reseller;
                login(updatedUserData); // Update state and localStorage
            }
        });
        return () => unsub();
    }
  }, [user?.id]);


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
      {children}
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
