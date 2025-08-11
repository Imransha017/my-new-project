'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Logo from '@/components/shared/Logo';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Reseller } from '@/lib/types';
import { resellers as initialResellers } from '@/lib/placeholder-data';
import { Separator } from '@/components/ui/separator';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chrome } from 'lucide-react';

const RESELLERS_STORAGE_KEY = 'resellers';

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    storeName: '',
    email: '',
    password: '',
  });
  const { user, loading } = useAuthContext();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
        router.push('/dashboard');
    }
  }, [user, loading, router]);

  useEffect(() => {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newReseller: Reseller = {
      id: `res_${Date.now()}`,
      name: formData.name,
      storeName: formData.storeName,
      email: formData.email,
      password: formData.password,
      memberSince: new Date().toISOString().split('T')[0],
      status: 'pending',
    };

    const updatedResellers = [...resellers, newReseller];
    try {
        localStorage.setItem(RESELLERS_STORAGE_KEY, JSON.stringify(updatedResellers));
    } catch (error) {
        console.error("Could not save to localStorage.");
    }
    
    console.log('New reseller signup:', formData);

    toast({
      title: 'Signup Successful!',
      description: 'Your account has been created and is pending admin approval.',
    });
    
    setTimeout(() => {
        router.push('/login');
    }, 2000)
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
        // After successful google sign in, the user will be redirected via the useEffect
    } catch (error) {
        setError('Failed to sign in with Google. Please try again.');
        console.error(error);
    }
  };

  if (loading || (!loading && user)) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
           <Logo />
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline">Become a Reseller</CardTitle>
            <CardDescription>Create your account to start selling and earning.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" required onChange={handleChange} value={formData.name} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input id="storeName" placeholder="John's Deals" required onChange={handleChange} value={formData.storeName} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required onChange={handleChange} value={formData.email} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required onChange={handleChange} value={formData.password} />
              </div>
              <Button type="submit" className="w-full">
                Create Account
              </Button>
            </form>
             <div className="relative my-4">
                <Separator />
                <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-2 text-sm text-muted-foreground">OR</span>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                <Chrome className="mr-2 h-4 w-4" />
                Continue with Google
            </Button>
            <div className="mt-4 text-center text-sm">
              Already have an account?{' '}
              <Link href="/login" className="underline text-primary">
                Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
