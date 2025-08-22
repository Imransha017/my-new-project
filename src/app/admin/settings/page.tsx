
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { handleUpdateSettings } from './actions';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { PlatformSettings } from '@/lib/types';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full md:w-auto">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Settings...
                </>
            ) : (
                <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Settings
                </>
            )}
        </Button>
    )
}

export default function SettingsPage() {
    const { toast } = useToast();
    const [settings, setSettings] = useState<PlatformSettings>({
        paymentNumber: '',
        codActivationFee: 0,
        courierChargeInsideDhaka: 0,
        courierChargeOutsideDhaka: 0,
        minimumWithdrawalAmount: 0,
    });
    const [loading, setLoading] = useState(true);
    
    const [state, formAction] = useActionState(handleUpdateSettings, { success: false, message: '' });

    useEffect(() => {
        async function fetchSettings() {
            setLoading(true);
            const settingsRef = doc(db, 'settings', 'platformConfig');
            const docSnap = await getDoc(settingsRef);
            if (docSnap.exists()) {
                setSettings(docSnap.data() as PlatformSettings);
            }
            setLoading(false);
        }
        fetchSettings();
    }, []);

    useEffect(() => {
        if (state.message) {
           toast({
            title: state.success ? 'Success' : 'Error',
            description: state.message,
            variant: state.success ? 'default' : 'destructive',
          });
        }
    }, [state, toast]);

    if (loading) {
        return <div className="p-8">Loading settings...</div>
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Platform Settings</h1>
            <form action={formAction}>
                <Card>
                    <CardHeader>
                        <CardTitle>General Configuration</CardTitle>
                        <CardDescription>
                            Manage general settings for your application. These settings will apply across the entire reseller platform.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="paymentNumber">Payment Number</Label>
                                <Input 
                                    id="paymentNumber" 
                                    name="paymentNumber" 
                                    placeholder="e.g., 01700000000" 
                                    defaultValue={settings?.paymentNumber || ''}
                                />
                                <p className="text-xs text-muted-foreground">The number resellers will send payments to (for COD activation, etc.).</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="codActivationFee">COD Activation Fee (BDT)</Label>
                                <Input 
                                    id="codActivationFee" 
                                    name="codActivationFee" 
                                    type="number"
                                    placeholder="300"
                                    defaultValue={settings?.codActivationFee || ''}
                                />
                                <p className="text-xs text-muted-foreground">The fee a reseller must pay to activate their Cash on Delivery service.</p>
                            </div>
                        </div>

                         <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="courierChargeInsideDhaka">Courier Charge (Inside Dhaka)</Label>
                                <Input 
                                    id="courierChargeInsideDhaka" 
                                    name="courierChargeInsideDhaka" 
                                    type="number"
                                    placeholder="70"
                                    defaultValue={settings?.courierChargeInsideDhaka || ''}
                                />
                                <p className="text-xs text-muted-foreground">Delivery charge for orders within Dhaka city.</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="courierChargeOutsideDhaka">Courier Charge (Outside Dhaka)</Label>
                                <Input 
                                    id="courierChargeOutsideDhaka" 
                                    name="courierChargeOutsideDhaka" 
                                    type="number"
                                    placeholder="120"
                                    defaultValue={settings?.courierChargeOutsideDhaka || ''}
                                />
                                <p className="text-xs text-muted-foreground">Delivery charge for orders outside of Dhaka city.</p>
                            </div>
                        </div>
                        
                         <div className="grid md:grid-cols-2 gap-6">
                             <div className="space-y-2">
                                <Label htmlFor="minimumWithdrawalAmount">Minimum Withdrawal Amount (BDT)</Label>
                                <Input 
                                    id="minimumWithdrawalAmount" 
                                    name="minimumWithdrawalAmount" 
                                    type="number"
                                    placeholder="300"
                                    defaultValue={settings?.minimumWithdrawalAmount || ''}
                                />
                                <p className="text-xs text-muted-foreground">The minimum amount a reseller can request for withdrawal.</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <SubmitButton />
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
