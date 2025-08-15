
'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { handleSendMessage } from '@/app/admin/orders/actions';
import type { Order } from '@/lib/types';
import { Loader2, Send } from 'lucide-react';

interface SendMessageModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                </>
            ) : (
                 <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Message
                </>
            )}
        </Button>
    )
}

export default function SendMessageModal({ order, isOpen, onClose }: SendMessageModalProps) {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  const action = handleSendMessage.bind(null, order.id);
  const [state, formAction] = useActionState(action, { success: false, message: '' });

  useEffect(() => {
    if (state.message) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
      if (state.success) {
        formRef.current?.reset();
        onClose();
      }
    }
  }, [state, toast, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <form action={formAction} ref={formRef}>
            <DialogHeader>
            <DialogTitle>Send Message</DialogTitle>
            <DialogDescription>
                Send a message to {order.resellerName} regarding order #{order.id.slice(0, 8)}.
            </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <Label htmlFor="message" className="sr-only">Message</Label>
                <Textarea
                    id="message"
                    name="message"
                    placeholder="Type your message here..."
                    rows={5}
                    required
                />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="secondary">Cancel</Button>
                </DialogClose>
                <SubmitButton />
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
