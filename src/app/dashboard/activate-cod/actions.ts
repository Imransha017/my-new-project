
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp, doc, getDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Reseller, CodRequest, PlatformSettings } from '@/lib/types';


const CodRequestSchema = z.object({
  paymentMethod: z.string().min(1, "Payment method is required."),
  transactionId: z.string().min(1, "Transaction ID is required."),
  paymentNumber: z.string().min(1, "Payment number is required."),
});

async function getCodActivationFee(): Promise<number> {
    const settingsRef = doc(db, 'settings', 'platformConfig');
    const docSnap = await getDoc(settingsRef);
    if (docSnap.exists()) {
        const settings = docSnap.data() as PlatformSettings;
        return settings.codActivationFee || 300;
    }
    return 300; // Default value
}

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
        const codFee = await getCodActivationFee();

        const codRequestData: Omit<CodRequest, 'id'> = {
            resellerId: user.id,
            resellerName: user.name,
            resellerEmail: user.email,
            amount: codFee,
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

    