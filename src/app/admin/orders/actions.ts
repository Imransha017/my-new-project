
'use server';

import { db } from '@/lib/firebase';
import { doc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function handleDeleteOrder(orderId: string) {
    if (!orderId) {
      return { success: false, message: 'Order ID is missing.' };
    }
    try {
        // The orderId is now the Firestore document ID, so we can delete it directly.
        await deleteDoc(doc(db, 'orders', orderId));

        revalidatePath('/admin/orders');
        return { success: true, message: 'Order deleted successfully.' };
    } catch (error) {
        console.error('Error deleting order: ', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to delete order: ${errorMessage}` };
    }
}

    