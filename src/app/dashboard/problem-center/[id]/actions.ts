
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const MessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
});

export async function handleSendMessage(ticketId: string, prevState: any, formData: FormData) {
  const validatedFields = MessageSchema.safeParse({
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.flatten().fieldErrors.message?.[0] || 'Invalid message.',
    };
  }

  try {
    const messagesRef = collection(db, 'problemTickets', ticketId, 'messages');
    await addDoc(messagesRef, {
      text: validatedFields.data.message,
      sender: 'reseller',
      timestamp: Timestamp.now(),
      read: false,
    });

    const ticketRef = doc(db, 'problemTickets', ticketId);
    await updateDoc(ticketRef, { hasUnreadAdminMessage: true });

    revalidatePath(`/dashboard/problem-center/${ticketId}`);
    
    return { success: true, message: 'Message sent successfully!' };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: `Failed to send message: ${errorMessage}` };
  }
}
