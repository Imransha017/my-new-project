
'use server';

import { db } from '@/lib/firebase';
import { doc, deleteDoc, collection, query, where, getDocs, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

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

export async function updateCustomerId(orderId: string, customerId: string) {
    if (!orderId || !customerId) {
        return { success: false, message: 'Order ID or Customer ID is missing.' };
    }
    try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { customerId: customerId });
        revalidatePath('/admin/orders');
        revalidatePath('/dashboard/my-orders');
        return { success: true, message: 'Customer ID updated successfully.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to update Customer ID: ${errorMessage}` };
    }
}

const messageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});

export async function handleSendMessage(orderId: string, prevState: any, formData: FormData) {
  const validatedFields = messageSchema.safeParse({
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.flatten().fieldErrors.message?.[0] || 'Invalid message.',
    };
  }

  try {
    const messagesRef = collection(db, 'orders', orderId, 'messages');
    await addDoc(messagesRef, {
      text: validatedFields.data.message,
      sender: 'admin',
      timestamp: Timestamp.now(),
      read: false,
    });

    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, { hasUnreadResellerMessage: true });

    revalidatePath('/admin/orders');
    revalidatePath('/dashboard/my-orders');
    
    return { success: true, message: 'Message sent successfully!' };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: `Failed to send message: ${errorMessage}` };
  }
}
