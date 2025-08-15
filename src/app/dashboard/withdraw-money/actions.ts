
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Order, Withdrawal } from '@/lib/types';
import { Reseller } from '@/lib/types';

const WithdrawalSchema = z.object({
  amount: z.coerce.number().min(300, 'Minimum withdrawal amount is ৳300.'),
  paymentMethod: z.string().min(1, 'Payment method is required.'),
  accountNumber: z.string().min(1, 'Account number is required.'),
  accountType: z.string().optional(),
});

async function getCurrentBalance(resellerId: string): Promise<number> {
    const ordersCol = collection(db, 'orders');
    const withdrawalsCol = collection(db, 'withdrawals');

    const deliveredOrdersQuery = query(ordersCol, where('resellerId', '==', resellerId), where('status', '==', 'Delivered'));
    const allWithdrawalsQuery = query(withdrawalsCol, where('resellerId', '==', resellerId));
    
    const [deliveredOrdersSnapshot, allWithdrawalsSnapshot] = await Promise.all([
        getDocs(deliveredOrdersQuery),
        getDocs(allWithdrawalsQuery),
    ]);

    const totalProfit = deliveredOrdersSnapshot.docs.reduce((sum, doc) => sum + (doc.data() as Order).profit, 0);
    
    const totalWithdrawn = allWithdrawalsSnapshot.docs.reduce((sum, doc) => {
        const withdrawal = doc.data() as Withdrawal;
        // Consider pending and completed withdrawals as deducted from balance
        if (withdrawal.status === 'completed' || withdrawal.status === 'pending') {
            return sum + withdrawal.amount;
        }
        return sum;
    }, 0);


    return totalProfit - totalWithdrawn;
}


export async function handleRequestWithdrawal(user: Reseller, prevState: any, formData: FormData) {
    if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }

    const validatedFields = WithdrawalSchema.safeParse({
        amount: formData.get('amount'),
        paymentMethod: formData.get('paymentMethod'),
        accountNumber: formData.get('accountNumber'),
        accountType: formData.get('accountType'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    const { amount, paymentMethod, accountNumber, accountType } = validatedFields.data;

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
            paymentMethod,
            paymentDetails: {
                number: accountNumber,
                ...(accountType && { type: accountType }),
            },
        };

        await addDoc(collection(db, 'withdrawals'), withdrawalData);
        revalidatePath('/dashboard/withdraw-money');
        return { success: true, message: 'Withdrawal request submitted successfully!' };

    } catch (error) {
        console.error('Error submitting withdrawal request: ', error);
        return { success: false, message: 'Failed to submit withdrawal request.' };
    }
}
