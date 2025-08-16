
'use server';

import { db } from '@/lib/firebase';
import { doc, updateDoc, writeBatch, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function approveCodRequest(requestId: string, resellerId: string) {
    if (!requestId || !resellerId) {
      return { success: false, message: 'Request ID or Reseller ID is missing.' };
    }
    try {
        const batch = writeBatch(db);

        const requestRef = doc(db, 'cod_requests', requestId);
        batch.update(requestRef, { status: 'completed' });

        const resellerRef = doc(db, 'resellers', resellerId);
        batch.update(resellerRef, { cashOnDeliveryActive: true });
        
        await batch.commit();

        revalidatePath('/admin/cod-requests');
        revalidatePath('/admin/resellers');
        
        return { success: true, message: 'COD request approved successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to approve request: ${errorMessage}` };
    }
}

export async function rejectCodRequest(requestId: string) {
    if (!requestId) {
      return { success: false, message: 'Request ID is missing.' };
    }
    try {
        const requestRef = doc(db, 'cod_requests', requestId);
        await updateDoc(requestRef, { status: 'rejected' });
        
        revalidatePath('/admin/cod-requests');
        
        return { success: true, message: 'COD request rejected successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to reject request: ${errorMessage}` };
    }
}


export async function handleDeleteCodRequest(requestId: string) {
    if (!requestId) {
        return { success: false, message: 'Request ID is missing.' };
    }
    try {
        await deleteDoc(doc(db, 'cod_requests', requestId));
        revalidatePath('/admin/cod-requests');
        return { success: true, message: 'COD request deleted successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to delete request: ${errorMessage}` };
    }
}
