
'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { handleUpdateProfile, handleChangePassword, handleUpdatePaymentDetails } from './actions';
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

    // Profile update form
    const updateProfileAction = handleUpdateProfile.bind(null, user!);
    const [updateState, updateFormAction] = useActionState(updateProfileAction, { success: false, message: '' });

    // Password change form
    const [passwordState, passwordFormAction] = useActionState(handleChangePassword, { success: false, message: '' });
    const passwordFormRef = useRef<HTMLFormElement>(null);

    // Payment details form
    const paymentDetailsAction = handleUpdatePaymentDetails.bind(null, user!);
    const [paymentState, paymentFormAction] = useActionState(paymentDetailsAction, { success: false, message: '' });
    const paymentFormRef = useRef<HTMLFormElement>(null);


    useEffect(() => {
        if (updateState.message) {
            toast({
                title: updateState.success ? 'Success' : 'Error',
                description: updateState.message,
                variant: updateState.success ? 'default' : 'destructive',
            });
            if(updateState.success && updateState.user) {
                login(updateState.user);
            }
        }
    }, [updateState, toast, login]);
    
    useEffect(() => {
        if (passwordState.message) {
            toast({
                title: passwordState.success ? 'Success' : 'Error',
                description: passwordState.message,
                variant: passwordState.success ? 'default' : 'destructive',
            });
            if (passwordState.success) {
                passwordFormRef.current?.reset();
            }
        }
    }, [passwordState, toast]);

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
                <form action={updateFormAction}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <CardDescription>View and update your personal details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="avatar">Avatar URL</Label>
                                <Input id="avatar" name="avatar" defaultValue={user.avatar} placeholder="https://example.com/image.png" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" name="name" defaultValue={user.name} required />
                                {updateState?.issues?.name && <p className="text-sm text-red-500">{updateState.issues.name[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" type="email" defaultValue={user.email} disabled />
                                <p className="text-xs text-muted-foreground">Email address cannot be changed.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Phone Number</Label>
                                <Input id="phoneNumber" name="phoneNumber" defaultValue={user.phoneNumber} required />
                                {updateState?.issues?.phoneNumber && <p className="text-sm text-red-500">{updateState.issues.phoneNumber[0]}</p>}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <SubmitButton pendingText="Updating...">Update Profile</SubmitButton>
                        </CardFooter>
                    </Card>
                </form>

                 <form action={passwordFormAction} ref={passwordFormRef}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>Update your account password.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Current Password</Label>
                                <Input id="currentPassword" name="currentPassword" type="password" required />
                                {passwordState?.issues?.currentPassword && <p className="text-sm text-red-500">{passwordState.issues.currentPassword[0]}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <Input id="newPassword" name="newPassword" type="password" required />
                                {passwordState?.issues?.newPassword && <p className="text-sm text-red-500">{passwordState.issues.newPassword[0]}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <Input id="confirmPassword" name="confirmPassword" type="password" required />
                                 {passwordState?.issues?.confirmPassword && <p className="text-sm text-red-500">{passwordState.issues.confirmPassword[0]}</p>}
                            </div>
                        </CardContent>
                        <CardFooter>
                             <SubmitButton pendingText="Changing Password...">Change Password</SubmitButton>
                        </CardFooter>
                    </Card>
                </form>
                 <form action={paymentFormAction} ref={paymentFormRef}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Information</CardTitle>
                            <CardDescription>Update your payment details for withdrawals.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="paymentMethod">Payment Method</Label>
                                 <Select name="paymentMethod" required defaultValue={user.paymentDetails?.method}>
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
                                <Input id="accountNumber" name="accountNumber" placeholder="Your account number" defaultValue={user.paymentDetails?.number} required />
                                {paymentState?.issues?.accountNumber && <p className="text-sm text-red-500">{paymentState.issues.accountNumber[0]}</p>}
                            </div>
                        </CardContent>
                        <CardFooter>
                           <SubmitButton pendingText="Saving...">Save Payment Info</SubmitButton>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </div>
    );
}
