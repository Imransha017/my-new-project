
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Reseller, CodRequest } from '@/lib/types';


const CodRequestSchema = z.object({
  paymentMethod: z.string().min(1, "Payment method is required."),
  transactionId: z.string().min(1, "Transaction ID is required."),
  paymentNumber: z.string().min(1, "Payment number is required."),
});

export async function handleCodActivationRequest(user: Reseller, prevState: any, formData: FormData) {
    if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }
    
    if (user.cashOnDeliveryActive) {
        return { success: false, message: 'Cash on Delivery is already active for your account.' };
    }

    const validatedFields = CodRequestSchema.safeParse({
        paymentMethod: formData.get('paymentMethod'),
        transactionId: formData.get('transactionId'),
        paymentNumber: formData.get('paymentNumber'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data provided.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    try {
        const { paymentMethod, transactionId, paymentNumber } = validatedFields.data;

        const codRequestData: Omit<CodRequest, 'id'> = {
            resellerId: user.id,
            resellerName: user.name,
            resellerEmail: user.email,
            amount: 300,
            paymentDetails: {
                method: paymentMethod,
                transactionId: transactionId,
                number: paymentNumber,
            },
            requestDate: Timestamp.now(),
            status: 'pending',
        };

        await addDoc(collection(db, 'cod_requests'), codRequestData);
        
        revalidatePath('/dashboard/activate-cod');
        
        return { 
            success: true, 
            message: 'Your request has been submitted successfully! Admin will review and activate it shortly.',
        };
    } catch (error) {
         console.error('Error submitting COD activation request: ', error);
        return { success: false, message: 'Failed to submit your request.' };
    }
}
