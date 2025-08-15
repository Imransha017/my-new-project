
'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handlePostAnnouncement, handleDeleteAnnouncement } from './actions';
import { Loader2, Megaphone, Trash2 } from 'lucide-react';
import { collection, getDocs, orderBy, query, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Announcement } from '@/lib/types';
import { format } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                </>
            ) : (
                <>
                    <Megaphone className="mr-2 h-4 w-4" />
                    Post Announcement
                </>
            )}
        </Button>
    );
}

async function getAnnouncements(): Promise<Announcement[]> {
    const announcementsCol = collection(db, 'announcements');
    const q = query(announcementsCol, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: data.date instanceof Timestamp ? data.date.toDate() : new Date(),
        } as Announcement;
    });
}

export default function AnnouncementPage() {
    const { toast } = useToast();
    const [state, formAction] = useActionState(handlePostAnnouncement, { success: false, message: '' });
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAnnouncements = async () => {
        setLoading(true);
        const data = await getAnnouncements();
        setAnnouncements(data);
        setLoading(false);
    }

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    useEffect(() => {
        if (state.message) {
            toast({
                title: state.success ? 'Success' : 'Error',
                description: state.message,
                variant: state.success ? 'default' : 'destructive',
            });
            if (state.success) {
                fetchAnnouncements();
                 const form = document.querySelector('form');
                if(form) form.reset();
            }
        }
    }, [state, toast]);

    const onDelete = async (announcementId: string) => {
        const result = await handleDeleteAnnouncement(announcementId);
         toast({
            title: result.success ? 'Success' : 'Error',
            description: result.message,
            variant: result.success ? 'default' : 'destructive',
        });
        if(result.success) {
            fetchAnnouncements();
        }
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Post a New Announcement</h1>
                    <form action={formAction}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Announcement Details</CardTitle>
                                <CardDescription>Create a new announcement for all resellers.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" name="title" placeholder="e.g., New Product Launch" required />
                                    {state?.issues?.title && <p className="text-sm text-red-500">{state.issues.title[0]}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea id="message" name="message" placeholder="Write your announcement message here..." rows={6} required />
                                    {state?.issues?.message && <p className="text-sm text-red-500">{state.issues.message[0]}</p>}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <SubmitButton />
                            </CardFooter>
                        </Card>
                    </form>
                </div>
                <div className="lg:col-span-2">
                     <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Previous Announcements</h1>
                     {loading ? (
                         <p>Loading announcements...</p>
                     ) : (
                         <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-4">
                            {announcements.length === 0 ? (
                                <p className="text-muted-foreground">No announcements found.</p>
                            ) : (
                                announcements.map(ann => (
                                    <Card key={ann.id}>
                                        <CardHeader>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <CardTitle>{ann.title}</CardTitle>
                                                    <CardDescription>{format(new Date(ann.date), 'PPpp')}</CardDescription>
                                                </div>
                                                 <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                         <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                                                            <Trash2 className="h-5 w-5" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete this announcement.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => onDelete(ann.id)} className="bg-destructive hover:bg-destructive/90">
                                                                Delete
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="whitespace-pre-wrap">{ann.message}</p>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                         </div>
                     )}
                </div>
            </div>
        </div>
    );
}
