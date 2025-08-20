
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Reseller, SupportTicket } from '@/lib/types';
import { redirect } from 'next/navigation';


const TicketSchema = z.object({
  orderId: z.string().min(1, 'Please select an order ID.'),
  message: z.string().min(10, 'Message must be at least 10 characters long.'),
});

export async function handleCreateTicket(user: Reseller, prevState: any, formData: FormData) {
    if (!user) {
        return { success: false, message: 'User not authenticated.' };
    }
    
    const validatedFields = TicketSchema.safeParse({
        orderId: formData.get('orderId'),
        message: formData.get('message'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data provided.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    let ticketId = '';
    try {
        const { orderId, message } = validatedFields.data;

        const ticketData: Omit<SupportTicket, 'id'> = {
            resellerId: user.id,
            resellerName: user.name,
            resellerEmail: user.email,
            resellerPhone: user.phoneNumber,
            subject: `Issue with Order: ${orderId.slice(0,8)}`,
            orderId: orderId,
            status: 'open',
            createdAt: Timestamp.now(),
        };

        const docRef = await addDoc(collection(db, 'support_tickets'), ticketData);
        ticketId = docRef.id;

        const messagesRef = collection(db, 'support_tickets', ticketId, 'messages');
        await addDoc(messagesRef, {
            text: message,
            sender: 'reseller',
            timestamp: Timestamp.now(),
        });
        
    } catch (error) {
         console.error('Error creating support ticket: ', error);
        return { success: false, message: 'Failed to create your ticket.' };
    }
    
    revalidatePath('/dashboard/order-problem');
    redirect(`/dashboard/order-problem/${ticketId}`);
}
