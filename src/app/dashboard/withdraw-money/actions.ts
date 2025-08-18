
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, doc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Order, Withdrawal, PlatformSettings } from '@/lib/types';
import { Reseller } from '@/lib/types';

async function getMinimumWithdrawalAmount(): Promise<number> {
    const settingsRef = doc(db, 'settings', 'platformConfig');
    const docSnap = await getDocs(query(collection(db, 'settings'), where('__name__', '==', 'platformConfig')));
    if (!docSnap.empty) {
        const settings = docSnap.docs[0].data() as PlatformSettings;
        return settings.minimumWithdrawalAmount || 300;
    }
    return 300; // Default value
}


const WithdrawalSchema = z.object({
  amount: z.coerce.number(),
});

async function getCurrentBalance(resellerId: string): Promise<number> {
    const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const ordersQuery = query(ordersCol, where('resellerId', '==', resellerId));
    const allWithdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));
    
    const [ordersSnapshot, allWithdrawalsSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(allWithdrawalsQuery),
    ]);
    
    const orders = ordersSnapshot.docs.map(doc => doc.data() as Order);
    
    let totalProfit = 0;
    let totalDeductions = 0;

    orders.forEach(order => {
        if (order.status === 'Delivered') {
            totalProfit += order.profit;
        } else if (order.status === 'Cancelled') {
            totalDeductions += order.courierCharge;
        }
        // For 'Returned' orders, profit is not added and courier charge is not deducted.
    });

    const totalWithdrawn = allWithdrawalsSnapshot.docs.reduce((sum, doc) => {
        const withdrawal = doc.data() as Withdrawal;
        // Consider pending and completed withdrawals as deducted from balance
        if (withdrawal.status === 'completed' || withdrawal.status === 'pending') {
            return sum + withdrawal.amount;
        }
        return sum;
    }, 0);


    return totalProfit - totalWithdrawn - totalDeductions;
}


export async function handleRequestWithdrawal(user: Reseller, prevState: any, formData: FormData) {
    if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }

    if (!user.paymentDetails) {
        return { success: false, message: 'Please set your payment details in your profile first.' };
    }
    
    const minWithdrawalAmount = await getMinimumWithdrawalAmount();

    const DynamicWithdrawalSchema = WithdrawalSchema.extend({
        amount: z.coerce.number().min(minWithdrawalAmount, `Minimum withdrawal amount is ৳${minWithdrawalAmount}.`)
    })

    const validatedFields = DynamicWithdrawalSchema.safeParse({
        amount: formData.get('amount'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    const { amount } = validatedFields.data;
    const { paymentDetails } = user;

    try {
        const currentBalance = await getCurrentBalance(user.id);
        
        if (amount > currentBalance) {
            return { success: false, message: 'Insufficient balance for this withdrawal request.' };
        }

        const withdrawalData: Omit<Withdrawal, 'id'> = {
            resellerId: user.id,
            resellerName: user.name,
            resellerEmail: user.email,
            amount,
            status: 'pending',
            requestDate: Timestamp.now(),
            paymentMethod: paymentDetails.method,
            paymentDetails: {
                number: paymentDetails.number,
                ...(paymentDetails.type && { type: paymentDetails.type }),
            },
        };

        await addDoc(collection(db, 'withdrawals'), withdrawalData);
        revalidatePath('/dashboard/withdraw-money');
        revalidatePath('/dashboard');
        return { success: true, message: 'Withdrawal request submitted successfully!' };

    } catch (error) {
        console.error('Error submitting withdrawal request: ', error);
        return { success: false, message: 'Failed to submit withdrawal request.' };
    }
}

    