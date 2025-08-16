
'use server';

import { db } from '@/lib/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function approveReseller(resellerId: string) {
    if (!resellerId) {
      return { success: false, message: 'Reseller ID is missing.' };
    }
    try {
        const resellerRef = doc(db, 'resellers', resellerId);
        await updateDoc(resellerRef, { status: 'approved' });
        revalidatePath('/admin/resellers');
        return { success: true, message: 'Reseller approved successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to approve reseller: ${errorMessage}` };
    }
}

export async function suspendReseller(resellerId: string) {
    if (!resellerId) {
      return { success: false, message: 'Reseller ID is missing.' };
    }
    try {
        const resellerRef = doc(db, 'resellers', resellerId);
        await updateDoc(resellerRef, { status: 'suspended' });
        revalidatePath('/admin/resellers');
        return { success: true, message: 'Reseller suspended successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to suspend reseller: ${errorMessage}` };
    }
}

export async function deleteReseller(resellerId: string) {
    if (!resellerId) {
      return { success: false, message: 'Reseller ID is missing.' };
    }
    try {
        // Note: This deletes the reseller document but not their Firebase Auth user.
        // For a full deletion, you would also need to delete the user from Firebase Authentication.
        const resellerRef = doc(db, 'resellers', resellerId);
        await deleteDoc(resellerRef);
        revalidatePath('/admin/resellers');
        return { success: true, message: 'Reseller deleted successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to delete reseller: ${errorMessage}` };
    }
}


export async function toggleCashOnDelivery(resellerId: string, currentStatus: boolean) {
    if (!resellerId) {
      return { success: false, message: 'Reseller ID is missing.' };
    }
    try {
        const resellerRef = doc(db, 'resellers', resellerId);
        await updateDoc(resellerRef, { cashOnDeliveryActive: !currentStatus });
        revalidatePath('/admin/resellers');
        const action = !currentStatus ? 'activated' : 'deactivated';
        return { success: true, message: `Cash on Delivery has been ${action}.` };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to update COD status: ${errorMessage}` };
    }
}
