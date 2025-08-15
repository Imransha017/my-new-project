
'use server';

import { z } from 'zod';
import { db, auth } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Reseller } from '@/lib/types';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

const ProfileSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  phoneNumber: z.string().min(1, 'Phone number is required.'),
  avatar: z.string().url().optional().or(z.literal('')),
});

export async function handleUpdateProfile(user: Reseller, prevState: any, formData: FormData) {
    if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }

    const validatedFields = ProfileSchema.safeParse({
        name: formData.get('name'),
        phoneNumber: formData.get('phoneNumber'),
        avatar: formData.get('avatar'),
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
        const { avatar, ...profileData } = validatedFields.data;
        const finalData = {
            ...profileData,
            ...(avatar && { avatar }),
        }

        await updateDoc(resellerRef, finalData);

        revalidatePath('/dashboard/profile');
        
        const updatedUser = {
            ...user,
            ...finalData,
        }

        return { 
            success: true, 
            message: 'Profile updated successfully!',
            user: updatedUser,
        };

    } catch (error) {
        console.error('Error updating profile: ', error);
        return { success: false, message: 'Failed to update profile.' };
    }
}


const PasswordSchema = z.object({
    currentPassword: z.string().min(6, 'Current password must be at least 6 characters.'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.'),
    confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters.'),
}).refine(data => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
});


export async function handleChangePassword(prevState: any, formData: FormData) {
    const validatedFields = PasswordSchema.safeParse({
        currentPassword: formData.get('currentPassword'),
        newPassword: formData.get('newPassword'),
        confirmPassword: formData.get('confirmPassword'),
    });
    
    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { currentPassword, newPassword } = validatedFields.data;
    const currentUser = auth.currentUser;

    if (!currentUser || !currentUser.email) {
        return { success: false, message: 'User not authenticated.' };
    }

    try {
        const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
        await reauthenticateWithCredential(currentUser, credential);
        await updatePassword(currentUser, newPassword);
        
        return { success: true, message: 'Password updated successfully!' };
    } catch (error: any) {
        console.error('Error changing password:', error);
         if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            return { success: false, message: 'The current password you entered is incorrect.' };
        }
        return { success: false, message: 'Failed to change password. Please try again.' };
    }
}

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
