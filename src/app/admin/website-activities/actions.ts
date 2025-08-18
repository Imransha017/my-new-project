
'use server';

import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function updateMenuItemStatus(href: string, status: boolean) {
    try {
        const settingsRef = doc(db, 'settings', 'resellerMenuItems');
        await setDoc(settingsRef, { [href]: status }, { merge: true });

        revalidatePath('/admin/website-activities');
        revalidatePath('/dashboard', 'layout'); 

        return { success: true, message: `Menu item status updated successfully.` };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return { success: false, message: `Failed to update status: ${errorMessage}` };
    }
}
