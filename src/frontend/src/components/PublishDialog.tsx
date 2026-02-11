import { useState } from 'react';
import { Copy, Check, ExternalLink, AlertCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ensureValidSlug } from '@/lib/domainSlug';

interface PublishDialogProps {
  isEditMode: boolean;
  defaultSlug?: string;
}

export default function PublishDialog({ isEditMode, defaultSlug = '' }: PublishDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [customSlug, setCustomSlug] = useState('');
  const [copied, setCopied] = useState(false);

  // Generate the live URL based on current location
  const generateLiveUrl = (slug: string): string => {
    const validSlug = ensureValidSlug(slug || defaultSlug || 'my-valentine');
    return `${window.location.origin}/${validSlug}`;
  };

  const handlePublishClick = () => {
    setIsOpen(true);
    setShowConfirmation(false);
    setCopied(false);
  };

  const handleConfirm = () => {
    setShowConfirmation(true);
  };

  const handleCopyUrl = async () => {
    const url = generateLiveUrl(customSlug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('URL copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy URL. Please copy it manually.');
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowConfirmation(false);
    setCustomSlug('');
    setCopied(false);
  };

  return (
    <>
      <Button
        onClick={handlePublishClick}
        className="bg-cream hover:bg-cream/90 text-wine font-semibold px-8 py-6 text-lg rounded-full shadow-lg transition-all duration-300 hover:scale-105"
      >
        <ExternalLink className="w-5 h-5 mr-2" />
        Go Live
      </Button>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent className="max-w-lg">
          {!showConfirmation ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-serif">
                  Publish Your Valentine's Message
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base space-y-4">
                  {isEditMode && (
                    <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-amber-800 text-sm">
                        <strong>Note:</strong> You are currently in edit mode. Make sure to save your changes and exit edit mode before sharing your live URL.
                      </p>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="custom-slug" className="text-sm font-medium">
                      Custom URL (optional)
                    </Label>
                    <Input
                      id="custom-slug"
                      type="text"
                      placeholder={ensureValidSlug(defaultSlug || 'my-valentine')}
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave blank to use the default. Only letters, numbers, and hyphens allowed (5-50 characters).
                    </p>
                  </div>

                  <p className="text-sm">
                    Your Valentine's message will be published and accessible via a shareable URL.
                  </p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={handleClose}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirm}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          ) : (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-serif">
                  Your Message is Live! 💝
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base space-y-4">
                  <p className="text-sm">
                    Share this URL with your loved one:
                  </p>
                  
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <code className="flex-1 text-sm font-mono break-all">
                      {generateLiveUrl(customSlug)}
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleCopyUrl}
                      className="flex-shrink-0"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {isEditMode && (
                    <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <p className="text-blue-800 text-sm">
                        Remember to exit edit mode to see your message as your loved one will see it.
                      </p>
                    </div>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction onClick={handleClose}>
                  Done
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
