
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, doc, addDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const replySchema = z.object({
  replyMessage: z.string().min(1, 'Reply message cannot be empty.'),
});

export async function handleReply(ticketId: string, prevState: any, formData: FormData) {
  const validatedFields = replySchema.safeParse({
    replyMessage: formData.get('replyMessage'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid data.',
      issues: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const messagesRef = collection(db, 'support_tickets', ticketId, 'messages');
    await addDoc(messagesRef, {
      text: validatedFields.data.replyMessage,
      sender: 'admin',
      timestamp: Timestamp.now(),
    });

    revalidatePath(`/admin/support-tickets/${ticketId}`);
    return { success: true, message: 'Reply sent successfully!' };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: `Failed to send reply: ${errorMessage}` };
  }
}

export async function handleCloseTicket(ticketId: string) {
    try {
        const ticketRef = doc(db, 'support_tickets', ticketId);
        await updateDoc(ticketRef, { status: 'closed' });
        revalidatePath('/admin/support-tickets');
        revalidatePath(`/admin/support-tickets/${ticketId}`);
        return { success: true, message: 'Ticket closed successfully.' };
    } catch(e) {
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred';
        return { success: false, message: `Failed to close ticket: ${errorMessage}` };
    }
}
