
'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { handleUpdatePaymentDetails } from './actions';
import { Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


function SubmitButton({ children, pendingText }: { children: React.ReactNode, pendingText: string }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {pendingText}
                </>
            ) : (
                children
            )}
        </Button>
    )
}


export default function ProfilePage() {
    const { user, login, loading } = useAuth();
    const { toast } = useToast();

    // Payment details form
    const paymentDetailsAction = handleUpdatePaymentDetails.bind(null, user!);
    const [paymentState, paymentFormAction] = useActionState(paymentDetailsAction, { success: false, message: '' });


    useEffect(() => {
        if (paymentState.message) {
            toast({
                title: paymentState.success ? 'Success' : 'Error',
                description: paymentState.message,
                variant: paymentState.success ? 'default' : 'destructive',
            });
            if(paymentState.success && paymentState.user) {
                login(paymentState.user);
            }
        }
    }, [paymentState, toast, login]);


    if (loading || !user) {
        return <div className="p-8">Loading profile...</div>;
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8">
            <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24 border-2 border-primary">
                    <AvatarImage src={user.avatar || `https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">{user.name}</h1>
                    <p className="text-muted-foreground">{user.email}</p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                        <CardDescription>Your personal details. This information cannot be edited.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" name="name" defaultValue={user.name} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" defaultValue={user.email} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input id="phoneNumber" name="phoneNumber" defaultValue={user.phoneNumber} disabled />
                        </div>
                    </CardContent>
                </Card>
                
                {user.paymentDetails ? (
                     <Card>
                        <CardHeader>
                            <CardTitle>Payment Information</CardTitle>
                            <CardDescription>Your saved payment details. This information cannot be edited.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="paymentMethod">Payment Method</Label>
                                <Input id="paymentMethod" defaultValue={user.paymentDetails.method} disabled />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="accountNumber">Account Number</Label>
                                <Input id="accountNumber" defaultValue={user.paymentDetails.number} disabled />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="accountType">Account Type</Label>
                                <Input id="accountType" defaultValue={user.paymentDetails.type} disabled />
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <form action={paymentFormAction}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment Information</CardTitle>
                                <CardDescription>
                                    Add your payment details for withdrawals. 
                                    <span className="font-semibold text-destructive"> This can only be done once.</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="paymentMethod">Payment Method</Label>
                                    <Select name="paymentMethod" required>
                                        <SelectTrigger id="paymentMethod">
                                            <SelectValue placeholder="Select a method" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Bkash">বিকাশ</SelectItem>
                                            <SelectItem value="Nagad">নগদ</SelectItem>
                                            <SelectItem value="Rocket">রকেট</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {paymentState?.issues?.paymentMethod && <p className="text-sm text-red-500">{paymentState.issues.paymentMethod[0]}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="accountNumber">Account Number</Label>
                                    <Input id="accountNumber" name="accountNumber" placeholder="Your account number" required />
                                    {paymentState?.issues?.accountNumber && <p className="text-sm text-red-500">{paymentState.issues.accountNumber[0]}</p>}
                                </div>
                            </CardContent>
                            <CardFooter>
                            <SubmitButton pendingText="Saving...">Save Payment Info</SubmitButton>
                            </CardFooter>
                        </Card>
                    </form>
                )}
            </div>
        </div>
    );
}
