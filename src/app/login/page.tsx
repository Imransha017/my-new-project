'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Logo from '@/components/shared/Logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Reseller } from '@/lib/types';
import { resellers as initialResellers } from '@/lib/placeholder-data';
import { Separator } from '@/components/ui/separator';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chrome } from 'lucide-react';


const RESELLERS_STORAGE_KEY = 'resellers';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [resellers, setResellers] = useState<Reseller[]>([]);
    const router = useRouter();
    const { user, loading } = useAuthContext();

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
            }
        } catch (error) {
            console.error("Could not access localStorage. Using initial data.");
            setResellers(initialResellers);
        }
    }, []);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Admin login
        if (email === 'emransha952@gmail.com') {
            if (password === 'Imran017') {
                sessionStorage.setItem('admin_authenticated', 'true');
                router.push('/admin');
                return;
            } else {
                setError('Incorrect password for admin. Please try again.');
                return;
            }
        }

        // Reseller login
        const reseller = resellers.find((r) => r.email === email);

        if (reseller) {
            if (reseller.password === password) {
                if (reseller.status === 'approved') {
                    // In a real app, you would set a reseller session
                    router.push('/dashboard');
                } else if (reseller.status === 'pending') {
                    setError('Your account is pending approval from the admin.');
                } else {
                    setError('Your account has been suspended. Please contact support.');
                }
            } else {
                setError('Incorrect password. Please try again.');
            }
        } else {
            setError('No account found with this email.');
        }
    };
    
    const handleGoogleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            router.push('/dashboard');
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
                        <CardTitle className="text-2xl font-headline">Welcome Back</CardTitle>
                        <CardDescription>Enter your credentials to access your account.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4" onSubmit={handleLogin}>
                            {error && (
                                <Alert variant="destructive">
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input 
                                    id="email" 
                                    type="email" 
                                    placeholder="m@example.com" 
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input 
                                    id="password" 
                                    type="password" 
                                    required 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <Button type="submit" className="w-full">
                                Login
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
                            Don&apos;t have an account?{' '}
                            <Link href="/signup" className="underline text-primary">
                                Sign up
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
