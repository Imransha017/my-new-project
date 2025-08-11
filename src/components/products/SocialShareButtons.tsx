'use client';

import { Button } from '@/components/ui/button';
import { Twitter, Facebook, MessageCircle } from 'lucide-react';

export default function SocialShareButtons({ url, title }: { url: string; title: string }) {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const shareLinks = {
        twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        whatsapp: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    };

    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Share:</span>
            <Button
                variant="outline"
                size="icon"
                onClick={() => window.open(shareLinks.facebook, '_blank')}
                aria-label="Share on Facebook"
            >
                <Facebook className="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => window.open(shareLinks.twitter, '_blank')}
                aria-label="Share on Twitter"
            >
                <Twitter className="h-4 w-4" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                onClick={() => window.open(shareLinks.whatsapp, '_blank')}
                aria-label="Share on WhatsApp"
            >
                <MessageCircle className="h-4 w-4" />
            </Button>
        </div>
    );
}
