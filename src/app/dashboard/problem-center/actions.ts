
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { Reseller } from '@/lib/types';

const TicketSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  message: z.string().min(1, 'Message is required.'),
  orderId: z.string().optional(),
});

export async function handleSubmitTicket(user: Reseller, prevState: any, formData: FormData) {
  if (!user) {
    return { success: false, message: 'User not authenticated.' };
  }

  const rawOrderId = formData.get('orderId');

  const validatedFields = TicketSchema.safeParse({
    subject: formData.get('subject'),
    message: formData.get('message'),
    orderId: rawOrderId === 'none' ? undefined : rawOrderId,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid data provided.',
      issues: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const { subject, message, orderId } = validatedFields.data;

    await addDoc(collection(db, 'problemTickets'), {
      resellerId: user.id,
      resellerName: user.name,
      resellerEmail: user.email,
      resellerPhone: user.phoneNumber,
      subject,
      message,
      orderId: orderId || null,
      status: 'Open',
      createdAt: Timestamp.now(),
      hasUnreadAdminMessage: true,
      hasUnreadResellerMessage: false,
    });

    revalidatePath('/dashboard/problem-center');
    return { success: true, message: 'Your ticket has been submitted successfully!' };
  } catch (error) {
    console.error('Error submitting ticket: ', error);
    return { success: false, message: 'Failed to submit your ticket.' };
  }
}
