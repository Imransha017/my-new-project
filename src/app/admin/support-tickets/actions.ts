
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { SupportTicket } from '@/lib/types';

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

export async function toggleTicketStatus(ticketId: string, newStatus: SupportTicket['status']) {
  if (!ticketId) {
    return { success: false, message: 'Ticket ID is missing.' };
  }

  try {
    const ticketRef = doc(db, 'support_tickets', ticketId);
    await updateDoc(ticketRef, { status: newStatus });
    
    revalidatePath(`/admin/support-tickets`);
    revalidatePath(`/admin/support-tickets/${ticketId}`);
    return { success: true, message: `Ticket status updated to ${newStatus}.` };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: `Failed to update ticket status: ${errorMessage}` };
  }
}
