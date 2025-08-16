
'use server';

import { db } from '@/lib/firebase';
import { doc, updateDoc, Timestamp, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function approveWithdrawal(withdrawalId: string) {
    if (!withdrawalId) {
      return { success: false, message: 'Withdrawal ID is missing.' };
    }
    try {
        const withdrawalRef = doc(db, 'withdrawals', withdrawalId);
        await updateDoc(withdrawalRef, { 
            status: 'completed',
            completionDate: Timestamp.now() 
        });
        revalidatePath('/admin/withdrawals');
        revalidatePath('/admin');
        return { success: true, message: 'Withdrawal approved successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to approve withdrawal: ${errorMessage}` };
    }
}

export async function rejectWithdrawal(withdrawalId: string) {
    if (!withdrawalId) {
      return { success: false, message: 'Withdrawal ID is missing.' };
    }
    try {
        const withdrawalRef = doc(db, 'withdrawals', withdrawalId);
        await updateDoc(withdrawalRef, { 
            status: 'rejected',
            completionDate: Timestamp.now()
        });
        revalidatePath('/admin/withdrawals');
        revalidatePath('/admin');
        return { success: true, message: 'Withdrawal rejected successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to reject withdrawal: ${errorMessage}` };
    }
}

export async function handleDeleteWithdrawal(withdrawalId: string) {
    if (!withdrawalId) {
        return { success: false, message: 'Withdrawal ID is missing.' };
    }
    try {
        await deleteDoc(doc(db, 'withdrawals', withdrawalId));
        revalidatePath('/admin/withdrawals');
        return { success: true, message: 'Withdrawal request deleted successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to delete withdrawal request: ${errorMessage}` };
    }
}
