
'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handlePostAnnouncement } from './actions';
import { Loader2, Megaphone } from 'lucide-react';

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

export default function AnnouncementPage() {
    const { toast } = useToast();
    const [state, formAction] = useActionState(handlePostAnnouncement, { success: false, message: '' });

    useEffect(() => {
        if (state.message) {
            toast({
                title: state.success ? 'Success' : 'Error',
                description: state.message,
                variant: state.success ? 'default' : 'destructive',
            });
        }
    }, [state, toast]);

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-6 font-headline">Post a New Announcement</h1>
            <div className="max-w-2xl mx-auto">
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
        </div>
    );
}
