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

const RESELLERS_STORAGE_KEY = 'resellers';

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });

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

    if (formData.password !== formData.confirmPassword) {
        toast({
            title: 'Error',
            description: 'Passwords do not match.',
            variant: 'destructive'
        });
        return;
    }

    const newReseller: Reseller = {
      id: `res_${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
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
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="m@example.com" required onChange={handleChange} value={formData.email} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input id="phoneNumber" type="tel" placeholder="+8801XXXXXXXXX" required onChange={handleChange} value={formData.phoneNumber} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required onChange={handleChange} value={formData.password} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" required onChange={handleChange} value={formData.confirmPassword} />
              </div>
              <Button type="submit" className="w-full">
                Create Account
              </Button>
            </form>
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
