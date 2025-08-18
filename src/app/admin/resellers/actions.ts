
'use server';

import { db } from '@/lib/firebase';
import { doc, updateDoc, deleteDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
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
        const batch = writeBatch(db);

        // 1. Delete Orders
        const ordersRef = collection(db, 'orders');
        const ordersQuery = query(ordersRef, where('resellerId', '==', resellerId));
        const ordersSnapshot = await getDocs(ordersQuery);
        ordersSnapshot.forEach(doc => batch.delete(doc.ref));

        // 2. Delete Withdrawals
        const withdrawalsRef = collection(db, 'withdrawals');
        const withdrawalsQuery = query(withdrawalsRef, where('resellerId', '==', resellerId));
        const withdrawalsSnapshot = await getDocs(withdrawalsQuery);
        withdrawalsSnapshot.forEach(doc => batch.delete(doc.ref));

        // 3. Delete COD Requests
        const codRequestsRef = collection(db, 'cod_requests');
        const codRequestsQuery = query(codRequestsRef, where('resellerId', '==', resellerId));
        const codRequestsSnapshot = await getDocs(codRequestsQuery);
        codRequestsSnapshot.forEach(doc => batch.delete(doc.ref));

        // 4. Delete Support Tickets and their sub-collections (messages)
        const ticketsRef = collection(db, 'support_tickets');
        const ticketsQuery = query(ticketsRef, where('resellerId', '==', resellerId));
        const ticketsSnapshot = await getDocs(ticketsQuery);
        for (const ticketDoc of ticketsSnapshot.docs) {
            const messagesRef = collection(ticketDoc.ref, 'messages');
            const messagesSnapshot = await getDocs(messagesRef);
            messagesSnapshot.forEach(msgDoc => batch.delete(msgDoc.ref));
            batch.delete(ticketDoc.ref);
        }

        // 5. Delete the reseller document itself
        const resellerRef = doc(db, 'resellers', resellerId);
        batch.delete(resellerRef);

        // Commit the batch
        await batch.commit();

        revalidatePath('/admin/resellers');
        return { success: true, message: 'Reseller and all their associated data have been deleted successfully.' };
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
