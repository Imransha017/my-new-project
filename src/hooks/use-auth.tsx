
'use client';

import { Reseller } from '@/lib/types';
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';


interface AuthContextType {
  user: Reseller | null;
  login: (userData: Reseller) => void;
  logout: () => void;
  loading: boolean;
  viewingAsReseller: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isBrowser = typeof window !== 'undefined';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<Reseller | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewAsResellerId = searchParams.get('viewAsReseller');
  const [viewingAsReseller, setViewingAsReseller] = useState(false);

  const fetchResellerData = useCallback(async (uid: string) => {
    const q = query(collection(db, 'resellers'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const resellerDoc = querySnapshot.docs[0];
      const resellerData = { id: resellerDoc.id, ...resellerDoc.data() } as Reseller;
      setUser(resellerData);
    } else {
      setUser(null);
    }
  }, []);

  const fetchResellerById = useCallback(async (resellerId: string) => {
    const resellerRef = doc(db, 'resellers', resellerId);
    const docSnap = await getDoc(resellerRef);
    if (docSnap.exists()) {
        const resellerData = { id: docSnap.id, ...docSnap.data() } as Reseller;
        setUser(resellerData);
        setViewingAsReseller(true);
    } else {
        // Handle case where reseller to view does not exist
        setUser(null);
        setViewingAsReseller(false);
    }
  }, []);


  useEffect(() => {
    setLoading(true);

    const isAdminSessionActive = sessionStorage.getItem('admin_authenticated') === 'true';

    if (viewAsResellerId && isAdminSessionActive) {
      fetchResellerById(viewAsResellerId).finally(() => setLoading(false));
    } else {
      setViewingAsReseller(false);
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          await fetchResellerData(firebaseUser.uid);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [viewAsResellerId, fetchResellerData, fetchResellerById]);


  const login = (userData: Reseller) => {
    setUser(userData);
  };

  const logout = () => {
    const isAdminSessionActive = sessionStorage.getItem('admin_authenticated') === 'true';
    if(viewingAsReseller && isAdminSessionActive) {
        router.push('/admin/resellers');
    } else {
        auth.signOut().then(() => {
            setUser(null);
            router.push('/login');
        });
    }
  };


  return (
    <AuthContext.Provider value={{ user, login, logout, loading, viewingAsReseller }}>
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
