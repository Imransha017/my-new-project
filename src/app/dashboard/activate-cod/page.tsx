
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { handleCodActivationRequest } from './actions';
import { Loader2, Truck, CheckCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import type { PlatformSettings, CodRequest } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';


function SubmitButton({ disabled }: { disabled?: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending || disabled} className="w-full">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    সাবমিট হচ্ছে...
                </>
            ) : (
                'পেমেন্ট কনফার্ম করুন'
            )}
        </Button>
    )
}

async function getCodRequests(resellerId: string): Promise<CodRequest[]> {
  const requestsCol = collection(db, 'cod_requests');
  const q = query(requestsCol, where('resellerId', '==', resellerId), orderBy('requestDate', 'desc'));
  const requestSnapshot = await getDocs(q);
  const requestList = requestSnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          requestDate: data.requestDate instanceof Timestamp ? data.requestDate.toDate() : new Date(),
      } as CodRequest
  });
  return requestList;
}

export default function ActivateCodPage() {
    const { user, loading } = useAuth();
    const { toast } = useToast();
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [requests, setRequests] = useState<CodRequest[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    const action = handleCodActivationRequest.bind(null, user!);
    const [state, formAction] = useActionState(action, { success: false, message: '' });

    const fetchData = async () => {
        if (!user) return;
        setLoadingData(true);
        try {
            const [settingsDoc, requestsData] = await Promise.all([
                 getDoc(doc(db, 'settings', 'platformConfig')),
                 getCodRequests(user.id)
            ]);
            if (settingsDoc.exists()) {
                setSettings(settingsDoc.data() as PlatformSettings);
            }
            setRequests(requestsData);
        } catch (error) {
            console.error("Failed to fetch data for COD page:", error);
            toast({
                title: 'Error',
                description: 'Could not load page data. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setLoadingData(false);
        }
    }

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    useEffect(() => {
        if (state.message) {
            toast({
                title: state.success ? 'সফল' : 'ত্রুটি',
                description: state.message,
                variant: state.success ? 'default' : 'destructive',
            });
            if (state.success) {
                fetchData();
            }
        }
    }, [state, toast]);
    
    const getStatusBadgeVariant = (status: CodRequest['status']) => {
        switch (status) {
          case 'pending': return 'secondary';
          case 'completed': return 'default';
          case 'rejected': return 'destructive';
          default: return 'outline';
        }
    };
    
    const getStatusBadgeClass = (status: CodRequest['status']) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            default: return '';
        }
    };

    if (loading || loadingData) {
        return <div className="p-8">Loading...</div>;
    }
    
    if (!user) {
         return <div className="p-8">Please log in to view this page.</div>;
    }

    if (user.cashOnDeliveryActive) {
        return (
             <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center">
                <Alert className="max-w-md border-green-500 bg-green-50 text-green-800">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <AlertTitle className="font-bold">সফল!</AlertTitle>
                    <AlertDescription>
                       আপনার অ্যাকাউন্টে ক্যাশ অন ডেলিভারি সার্ভিস ইতিমধ্যে চালু আছে।
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    const codFee = settings?.codActivationFee || 300;
    const paymentNumber = settings?.paymentNumber || '01759968476';

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center gap-8">
            <div className="w-full max-w-xl">
                 <form action={formAction}>
                    <Card>
                        <CardHeader className="text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
                                <Truck className="h-8 w-8 text-primary" />
                            </div>
                            <CardTitle className="text-2xl font-bold">ক্যাশ অন ডেলিভারি চালু করুন</CardTitle>
                            <CardDescription>
                                {codFee} টাকা পেমেন্ট করে আপনার ক্যাশ অন ডেলিভারি সার্ভিসটি চালু করুন।
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-center bg-secondary p-4 rounded-md">
                                <p className="font-semibold text-green-600">{paymentNumber} নাম্বারে নগদ/বিকাশ/রকেট-এ টাকা পেমেন্ট করুন</p>
                                <p className="text-2xl font-bold text-red-500 my-2">৳{codFee}</p>
                                <p className="text-sm text-muted-foreground">অনুগ্রহ করে নিচের পেমেন্ট তথ্য পূরণ করে আপনার পেমেন্ট নিশ্চিত করুন।</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="payment-method">পেমেন্ট মাধ্যম</Label>
                                <Select name="paymentMethod" required>
                                    <SelectTrigger id="payment-method">
                                        <SelectValue placeholder="একটি মাধ্যম নির্বাচন করুন" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Bkash">বিকাশ</SelectItem>
                                        <SelectItem value="Nagad">নগদ</SelectItem>
                                        <SelectItem value="Rocket">রকেট</SelectItem>
                                    </SelectContent>
                                </Select>
                                {state?.issues?.paymentMethod && <p className="text-sm text-red-500">{state.issues.paymentMethod[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="transactionId">ট্রানজেকশন আইডি</Label>
                                <Input id="transactionId" name="transactionId" placeholder="আপনার ট্রানজেকশন আইডি লিখুন" required />
                                {state?.issues?.transactionId && <p className="text-sm text-red-500">{state.issues.transactionId[0]}</p>}
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="paymentNumber">পেমেন্ট নাম্বার</Label>
                                <Input id="paymentNumber" name="paymentNumber" placeholder="যে নাম্বার থেকে পেমেন্ট করেছেন" required />
                                 {state?.issues?.paymentNumber && <p className="text-sm text-red-500">{state.issues.paymentNumber[0]}</p>}
                            </div>
                        </CardContent>
                        <CardFooter>
                            <SubmitButton disabled={!!user.cashOnDeliveryActive} />
                        </CardFooter>
                    </Card>
                </form>
            </div>
            
            <div className="w-full max-w-4xl">
                 <Card>
                    <CardHeader>
                        <CardTitle>আবেদনের ইতিহাস</CardTitle>
                        <CardDescription>আপনার পূর্ববর্তী এবং বর্তমান COD অ্যাক্টিভেশন অনুরোধের তালিকা।</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>অনুরোধের তারিখ</TableHead>
                                    <TableHead>পরিমাণ</TableHead>
                                    <TableHead>পেমেন্ট মাধ্যম</TableHead>
                                    <TableHead>ট্রানজেকশন আইডি</TableHead>
                                    <TableHead>স্ট্যাটাস</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests.length > 0 ? (
                                    requests.map(req => (
                                        <TableRow key={req.id}>
                                            <TableCell>{format(new Date(req.requestDate), 'PPp')}</TableCell>
                                            <TableCell>৳{req.amount.toFixed(2)}</TableCell>
                                            <TableCell>{req.paymentDetails.method}</TableCell>
                                            <TableCell className="font-mono text-xs">{req.paymentDetails.transactionId}</TableCell>
                                            <TableCell>
                                                <Badge variant={getStatusBadgeVariant(req.status)} className={getStatusBadgeClass(req.status)}>
                                                    {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">
                                            কোনো অনুরোধ পাওয়া যায়নি।
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
