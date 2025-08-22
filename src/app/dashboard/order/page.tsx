
'use client';

import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Loader2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { districtUpazilas } from '@/lib/location-data';
import { db } from '@/lib/firebase';
import { collection, addDoc, updateDoc, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose, DialogFooter } from '@/components/ui/dialog';
import type { AdvancePaymentInfo, CartItem as CartItemType, PlatformSettings } from '@/lib/types';


const districts = Object.keys(districtUpazilas);

export default function OrderPage() {
    const { items, removeItem, total, clearCart } = useCart();
    const { toast } = useToast();
    const router = useRouter();
    const { user } = useAuth();
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [loadingSettings, setLoadingSettings] = useState(true);

    const [courierCharge, setCourierCharge] = useState(120);
    const [selectedDistrict, setSelectedDistrict] = useState<string>('');
    const [upazilas, setUpazilas] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    const [customerPhone, setCustomerPhone] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [selectedUpazila, setSelectedUpazila] = useState<string>('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [otherInfo, setOtherInfo] = useState('');
    const [advanceCharge, setAdvanceCharge] = useState('yes');
    
    // New state for payment modal
    const [advancePaymentType, setAdvancePaymentType] = useState<'delivery' | 'full'>('delivery');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [paymentNumber, setPaymentNumber] = useState('');

    useEffect(() => {
        async function fetchSettings() {
            setLoadingSettings(true);
            const settingsRef = doc(db, 'settings', 'platformConfig');
            const docSnap = await getDoc(settingsRef);
            if (docSnap.exists()) {
                const fetchedSettings = docSnap.data() as PlatformSettings;
                setSettings(fetchedSettings);
                // Set initial courier charge based on settings for outside Dhaka
                setCourierCharge(fetchedSettings.courierChargeOutsideDhaka ?? 120);
            }
            setLoadingSettings(false);
        }
        fetchSettings();
    }, []);

    const handleDistrictChange = (district: string) => {
        setSelectedDistrict(district);
        setSelectedUpazila('');
        setUpazilas(districtUpazilas[district as keyof typeof districtUpazilas] || []);
        
        let charge = settings?.courierChargeOutsideDhaka ?? 120;
        if (district === 'ঢাকা') {
            charge = settings?.courierChargeInsideDhaka ?? 70;
        }
        setCourierCharge(charge);
    };

    const profit = items.reduce((acc, item) => {
        return acc + (item.price - item.resellerPrice) * item.quantity;
    }, 0);
    
    const finalTotal = total + courierCharge;

    const advanceAmount = advancePaymentType === 'full' ? finalTotal : courierCharge;


    const validateOrderForm = () => {
        if (!user) {
             toast({
                title: 'ত্রুটি',
                description: 'অনুগ্রহ করে আবার লগইন করুন।',
                variant: 'destructive',
            });
            return false;
        }

        if (!customerPhone || !customerName || !selectedDistrict || !selectedUpazila || !customerAddress || items.length === 0) {
            toast({
                title: 'ত্রুটি',
                description: 'অনুগ্রহ করে সকল প্রয়োজনীয় তথ্য পূরণ করুন।',
                variant: 'destructive',
            });
            return false;
        }
        return true;
    }
    
    const handleOrderSubmit = async (advancePaymentInfo?: AdvancePaymentInfo) => {
        if (!validateOrderForm()) return;
        
        setIsSubmitting(true);

        try {
            const plainItems = items.map(item => ({
                id: item.id,
                name: item.name,
                image: item.image,
                price: item.price,
                resellerPrice: item.resellerPrice,
                quantity: item.quantity,
                size: item.size,
                sku: item.sku,
            } as CartItemType));

            const orderData: any = {
                resellerId: user!.id,
                resellerName: user!.name,
                resellerEmail: user!.email,
                resellerPhone: user!.phoneNumber,
                customerName,
                customerPhone,
                customerAddress,
                district: selectedDistrict,
                upazila: selectedUpazila,
                otherInfo,
                items: plainItems,
                totalAmount: finalTotal,
                profit,
                courierCharge,
                status: 'Pending',
                orderDate: new Date(),
            };

            if (advancePaymentInfo) {
                orderData.advancePaymentInfo = advancePaymentInfo;
            }

            const docRef = await addDoc(collection(db, 'orders'), orderData);
            await updateDoc(doc(db, 'orders', docRef.id), { id: docRef.id });
            
            toast({
                title: 'অর্ডার কনফার্ম হয়েছে!',
                description: 'আপনার অর্ডারটি সফলভাবে জমা দেওয়া হয়েছে।',
            });
            clearCart();
            router.push('/dashboard/my-orders');
        } catch (error) {
            console.error("Error adding document: ", error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
            toast({
                title: 'ত্রুটি',
                description: `অর্ডার জমা দেওয়ার সময় একটি সমস্যা হয়েছে: ${errorMessage}`,
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
            setShowPaymentModal(false);
        }
    }
    
    const handleConfirmOrderClick = () => {
        if (!validateOrderForm()) return;

        if (advanceCharge === 'yes') {
            setShowPaymentModal(true);
        } else {
            handleOrderSubmit();
        }
    }

    const handlePaymentConfirm = () => {
        if (!paymentMethod || !transactionId || !paymentNumber) {
            toast({
                title: 'ত্রুটি',
                description: 'অনুগ্রহ করে পেমেন্টের সকল তথ্য পূরণ করুন।',
                variant: 'destructive',
            });
            return;
        }
        const paymentInfo: AdvancePaymentInfo = {
            method: paymentMethod,
            transactionId: transactionId,
            paymentNumber: paymentNumber,
            type: advancePaymentType,
            amount: advanceAmount,
        };
        handleOrderSubmit(paymentInfo);
    }


    if (items.length === 0 && !isSubmitting) {
        return (
            <div className="p-8 text-center">
                <p>আপনার কার্ট খালি। অর্ডার করার জন্য কিছু পণ্য যোগ করুন।</p>
                <Button onClick={() => router.push('/dashboard/products')} className="mt-4">
                    পণ্য দেখতে যান
                </Button>
            </div>
        )
    }

    if (loadingSettings) {
        return <div className="p-8">Loading settings...</div>
    }

    const codAllowed = user?.cashOnDeliveryActive === true;

    return (
        <>
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full">
            <h1 className="text-3xl font-bold tracking-tighter font-headline mb-6">রিসেলার ড্যাশবোর্ড</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Order Summary */}
                <div className="lg:col-span-1 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>অর্ডার সারসংক্ষেপ</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {items.map(item => (
                                <div key={`${item.id}-${item.size}`} className="flex items-start justify-between gap-4 border-b pb-4 last:border-b-0">
                                    <div className="flex items-center gap-3">
                                        <div className="relative h-16 w-16 rounded-md overflow-hidden border">
                                            <Image src={item.image || 'https://placehold.co/100x100.png'} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm">{item.name}</p>
                                            <p className="text-xs text-muted-foreground">পরিমাণ: {item.quantity} x ৳{item.price.toFixed(0)}</p>
                                            <p className="text-xs text-muted-foreground">সাইজ: {item.size}</p>
                                            <p className="text-sm font-medium">মোট টাকা: ৳{(item.quantity * item.price).toFixed(0)}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeItem(item.id, item.size)}>
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
                                </div>
                            ))}
                            <div className="space-y-2 pt-4 border-t">
                                <div className="flex justify-between font-semibold">
                                    <span>সর্বমোট পণ্যের দাম:</span>
                                    <span>৳{total.toFixed(0)}</span>
                                </div>
                                 <div className="flex justify-between font-semibold text-green-600">
                                    <span>আপনার লাভ:</span>
                                    <span>৳{profit.toFixed(0)}</span>
                                 </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                
                {/* Delivery Information */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>ডেলিভারির তথ্য</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="font-semibold">কাস্টমারের মোবাইল নং (১১ সংখ্যা) <span className="text-red-500">*</span></Label>
                                <Input id="phone" placeholder="01XXXXXXXXX" required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                                <p className="text-xs text-red-500">কাস্টমারের বিকল্প ফোন নম্বর থাকলে ডেলিভারি এড্রেস বক্সে নিচে লিখে দিবেন।</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="name" className="font-semibold">কাস্টমারের নাম <span className="text-red-500">*</span></Label>
                                <Input id="name" placeholder="আপনার কাস্টমারের নাম লিখুন" required value={customerName} onChange={e => setCustomerName(e.target.value)}/>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="district" className="font-semibold">কাস্টমারের জেলা <span className="text-red-500">*</span></Label>
                                    <Select onValueChange={handleDistrictChange} value={selectedDistrict}>
                                        <SelectTrigger id="district">
                                            <SelectValue placeholder="একটি জেলা নির্বাচন করুন" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {districts.map(district => (
                                                <SelectItem key={district} value={district}>{district}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="area" className="font-semibold">কাস্টমারের থানা/এরিয়া <span className="text-red-500">*</span></Label>
                                    <Select disabled={!selectedDistrict} onValueChange={setSelectedUpazila} value={selectedUpazila}>
                                        <SelectTrigger id="area">
                                            <SelectValue placeholder={selectedDistrict ? "একটি থানা নির্বাচন করুন" : "প্রথমে জেলা নির্বাচন করুন"} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {upazilas.map(upazila => (
                                                <SelectItem key={upazila} value={upazila}>{upazila}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address" className="font-semibold">ডেলিভারির ঠিকানা <span className="text-red-500">*</span></Label>
                                <Textarea id="address" placeholder="কাস্টমারের সম্পূর্ণ ঠিকানা লিখুন..." required value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} />
                                <p className="text-xs text-red-500">কাস্টমার ঠিকানা স্পষ্ট এবং সঠিক করে লিখুন, অস্পষ্ট ঠিকানা দিলে ডেলিভারি লেট হয়।</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="other-info" className="font-semibold">অন্যান্য তথ্য</Label>
                                <Textarea id="other-info" placeholder="অন্যান্য তথ্য লিখুন..." value={otherInfo} onChange={e => setOtherInfo(e.target.value)} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="courier-charge" className="font-semibold">কুরিয়ার চার্জ <span className="text-red-500">*</span></Label>
                                <Input id="courier-charge" type="number" value={courierCharge} required readOnly />
                                <p className="text-xs text-muted-foreground">ঢাকার ভেতরে সিটি {settings?.courierChargeInsideDhaka ?? 70} টাকা, এবং ঢাকার বাহিরে {settings?.courierChargeOutsideDhaka ?? 120} টাকা।</p>
                            </div>
                            <div className="space-y-2">
                                <Label className="font-semibold">চার্জ অগ্রিম নিয়েছেন? <span className="text-red-500">*</span></Label>
                                <RadioGroup 
                                    value={advanceCharge} 
                                    onValueChange={(value) => {
                                        if (value === 'no' && !codAllowed) return;
                                        setAdvanceCharge(value)
                                    }} 
                                    className="flex items-center gap-4"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="yes" id="yes" />
                                        <Label htmlFor="yes">হ্যাঁ</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="no" id="no" disabled={!codAllowed}/>
                                        <Label htmlFor="no" className={!codAllowed ? 'text-muted-foreground cursor-not-allowed' : ''}>না</Label>
                                    </div>
                                </RadioGroup>
                                 <p className="text-xs text-muted-foreground">
                                    {codAllowed 
                                        ? "অর্ডার কনফার্ম করতে ডেলিভারি চার্জ অগ্রিম নিতে পারেন অথবা ক্যাশ অন ডেলিভারি করতে পারেন।"
                                        : "আপনার অ্যাকাউন্টে ক্যাশ অন ডেলিভারি চালু নেই। অর্ডার কনফার্ম করতে ডেলিভারি চার্জ অগ্রিম নিতে হবে।"
                                    }
                                </p>
                            </div>

                            <div className="pt-6 border-t text-right space-y-2">
                                <p className="text-lg font-bold">পণ্য ও ডেলিভারি সহ মোট খরচ: <span className="text-primary">৳{finalTotal.toFixed(0)}</span></p>
                                <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={handleConfirmOrderClick} disabled={isSubmitting}>
                                    {isSubmitting ? 'অর্ডার জমা হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>

        <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center text-xl font-bold">ডেলিভারি চার্জ পেমেন্টের তথ্য</DialogTitle>
                     <DialogClose asChild>
                        <Button variant="ghost" size="icon" className="absolute right-4 top-4 rounded-full">
                            <X className="h-4 w-4" />
                        </Button>
                    </DialogClose>
                </DialogHeader>
                <div className="p-4 space-y-4">
                    <RadioGroup value={advancePaymentType} onValueChange={(v) => setAdvancePaymentType(v as 'delivery' | 'full')} className="grid grid-cols-2 gap-4">
                        <div>
                            <RadioGroupItem value="delivery" id="delivery" className="peer sr-only" />
                            <Label htmlFor="delivery" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                শুধু ডেলিভারি চার্জ
                            </Label>
                        </div>
                        <div>
                            <RadioGroupItem value="full" id="full" className="peer sr-only" />
                            <Label htmlFor="full" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                সম্পূর্ণ পেমেন্ট
                            </Label>
                        </div>
                    </RadioGroup>

                    <div className="text-center">
                        <p className="font-semibold text-green-600">{settings?.paymentNumber ?? '01759968476'} নাম্বারে নগদ/বিকাশ/রকেট টাকা পেমেন্ট করুন</p>
                        <p className="text-sm text-muted-foreground mt-2">অনুগ্রহ করে নিচের পেমেন্ট তথ্য পূরণ করে আপনার অগ্রিম পেমেন্ট নিশ্চিত করুন।</p>
                        <p className="text-2xl font-bold text-red-500 my-4">৳ {advanceAmount.toFixed(0)}</p>
                    </div>
                </div>
                <div className="px-4 space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="payment-method">পেমেন্ট মাধ্যম</Label>
                        <Select onValueChange={setPaymentMethod} value={paymentMethod}>
                            <SelectTrigger id="payment-method">
                                <SelectValue placeholder="একটি মাধ্যম নির্বাচন করুন" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Bkash">বিকাশ</SelectItem>
                                <SelectItem value="Nagad">নগদ</SelectItem>
                                <SelectItem value="Rocket">রকেট</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="transaction-id">ট্রানজেকশন আইডি</Label>
                        <Input id="transaction-id" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="আপনার ট্রানজেকশন আইডি লিখুন" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payment-number">পেমেন্ট নাম্বার</Label>
                        <Input id="payment-number" value={paymentNumber} onChange={(e) => setPaymentNumber(e.target.value)} placeholder="যে নাম্বার থেকে পেমেন্ট করেছেন" />
                    </div>
                </div>
                <DialogFooter className="px-4 pt-6 flex-row !justify-between">
                    <Button type="button" variant="outline" onClick={() => setShowPaymentModal(false)}>
                        বাতিল করুন
                    </Button>
                    <Button type="button" className="bg-teal-500 hover:bg-teal-600" onClick={handlePaymentConfirm} disabled={isSubmitting}>
                         {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                কনফার্ম হচ্ছে...
                            </>
                         ) : 'পেমেন্ট কনফার্ম করুন'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </>
    );
}
