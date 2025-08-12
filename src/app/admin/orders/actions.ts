
'use server';

import { db } from '@/lib/firebase';
import { doc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function handleDeleteOrder(orderId: string) {
    if (!orderId) {
      return { success: false, message: 'Order ID is missing.' };
    }
    try {
        const ordersRef = collection(db, 'orders');
        const q = query(ordersRef, where('id', '==', orderId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return { success: false, message: 'Order not found.' };
        }

        const orderDoc = querySnapshot.docs[0];
        await deleteDoc(doc(db, 'orders', orderDoc.id));

        revalidatePath('/admin/orders');
        return { success: true, message: 'Order deleted successfully.' };
    } catch (error) {
        console.error('Error deleting order: ', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to delete order: ${errorMessage}` };
    }
}
