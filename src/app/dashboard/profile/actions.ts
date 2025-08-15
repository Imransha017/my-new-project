
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Reseller } from '@/lib/types';


const PaymentDetailsSchema = z.object({
    paymentMethod: z.string().min(1, "Payment method is required."),
    accountNumber: z.string().min(1, "Account number is required."),
});


export async function handleUpdatePaymentDetails(user: Reseller, prevState: any, formData: FormData) {
     if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }

    const validatedFields = PaymentDetailsSchema.safeParse({
        paymentMethod: formData.get('paymentMethod'),
        accountNumber: formData.get('accountNumber'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    try {
        const resellerRef = doc(db, 'resellers', user.id);
        const paymentDetails = {
            method: validatedFields.data.paymentMethod,
            number: validatedFields.data.accountNumber,
            type: 'personal', // As requested
        };
        await updateDoc(resellerRef, { paymentDetails });
        
        revalidatePath('/dashboard/profile');
        
        const updatedUser = {
            ...user,
            paymentDetails: paymentDetails,
        }

        return { 
            success: true, 
            message: 'Payment details updated successfully!',
            user: updatedUser,
        };
    } catch (error) {
         console.error('Error updating payment details: ', error);
        return { success: false, message: 'Failed to update payment details.' };
    }

}
