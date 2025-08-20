
'use server';

import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { ProblemTicket } from '@/lib/types';

export async function updateTicketStatus(ticketId: string, newStatus: ProblemTicket['status']) {
  if (!ticketId || !newStatus) {
    return { success: false, message: 'Ticket ID or new status is missing.' };
  }
  try {
    const ticketRef = doc(db, 'problemTickets', ticketId);
    await updateDoc(ticketRef, { status: newStatus });
    revalidatePath('/admin/problem-tickets');
    revalidatePath(`/admin/problem-tickets/${ticketId}`);
    return { success: true, message: 'Ticket status updated successfully.' };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, message: `Failed to update status: ${errorMessage}` };
  }
}
