
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const AnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  message: z.string().min(1, 'Message is required.'),
});

export async function handlePostAnnouncement(prevState: any, formData: FormData) {
    const validatedFields = AnnouncementSchema.safeParse({
        title: formData.get('title'),
        message: formData.get('message'),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Invalid data provided.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const { title, message } = validatedFields.data;
        
        await addDoc(collection(db, 'announcements'), {
            title,
            message,
            date: Timestamp.now(),
        });

        revalidatePath('/admin/announcement');
        
        return { success: true, message: 'Announcement posted successfully!' };
    } catch (error) {
        console.error('Error posting announcement: ', error);
        return { success: false, message: 'Failed to post announcement.' };
    }
}
