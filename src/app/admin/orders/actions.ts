'use server';

import { db } from '@/lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function handleDeleteOrder(orderId: string) {
    try {
        const orderRef = doc(db, 'orders', orderId);
        await deleteDoc(orderRef);
        revalidatePath('/admin/orders');
        return { success: true, message: 'Order deleted successfully.' };
    } catch (error) {
        console.error('Error deleting order: ', error);
        return { success: false, message: 'Failed to delete order.' };
    }
}
