
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const SettingsSchema = z.object({
  paymentNumber: z.string().optional(),
  codActivationFee: z.coerce.number().positive('Must be a positive number').optional(),
  courierChargeInsideDhaka: z.coerce.number().positive('Must be a positive number').optional(),
  courierChargeOutsideDhaka: z.coerce.number().positive('Must be a positive number').optional(),
  minimumWithdrawalAmount: z.coerce.number().positive('Must be a positive number').optional(),
});

export async function handleUpdateSettings(prevState: any, formData: FormData) {
    const validatedFields = SettingsSchema.safeParse({
        paymentNumber: formData.get('paymentNumber') || undefined,
        codActivationFee: formData.get('codActivationFee') || undefined,
        courierChargeInsideDhaka: formData.get('courierChargeInsideDhaka') || undefined,
        courierChargeOutsideDhaka: formData.get('courierChargeOutsideDhaka') || undefined,
        minimumWithdrawalAmount: formData.get('minimumWithdrawalAmount') || undefined,
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data provided.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const settingsRef = doc(db, 'settings', 'platformConfig');
        
        // Filter out undefined values so we only set what's provided
        const dataToUpdate = Object.fromEntries(
            Object.entries(validatedFields.data).filter(([, value]) => value !== undefined)
        );

        if (Object.keys(dataToUpdate).length === 0) {
            return { success: true, message: 'No new settings to save.' };
        }

        await setDoc(settingsRef, dataToUpdate, { merge: true });

        revalidatePath('/admin/settings');
        // Revalidate other paths that might use these settings
        revalidatePath('/dashboard/order');
        revalidatePath('/dashboard/activate-cod');
        revalidatePath('/dashboard/withdraw-money');
        
        return { success: true, message: 'Settings updated successfully!' };
    } catch (error) {
        console.error('Error updating settings: ', error);
        return { success: false, message: 'Failed to update settings.' };
    }
}

    