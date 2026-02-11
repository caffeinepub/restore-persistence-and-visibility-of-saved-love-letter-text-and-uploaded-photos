import { useState } from 'react';
import { FileText, Copy, Download, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useGetLoveLetter, useGetAllReasons, useGetAllMemories } from '../hooks/useQueries';
import { loadLastKnownLoveLetter, loadLastKnownMemories } from '../lib/lastKnownContent';
import { buildDraftSections, buildPlainTextDraft } from '../lib/draftText';

export default function DraftDialog() {
  const [open, setOpen] = useState(false);

  const { data: loveLetterData, isLoading: isLoadingLetter, isError: isErrorLetter } = useGetLoveLetter();
  const { data: reasonsData, isLoading: isLoadingReasons, isError: isErrorReasons } = useGetAllReasons();
  const { data: memoriesData, isLoading: isLoadingMemories, isError: isErrorMemories } = useGetAllMemories();

  // Use localStorage fallbacks for love letter and memories
  const loveLetter = loveLetterData || (isErrorLetter ? loadLastKnownLoveLetter() : undefined);
  const memories = memoriesData || (isErrorMemories ? loadLastKnownMemories() : undefined);
  const reasons = reasonsData;

  const isLoading = isLoadingLetter || isLoadingReasons || isLoadingMemories;
  const sections = buildDraftSections(loveLetter || undefined, reasons, memories || undefined);
  const plainText = buildPlainTextDraft(sections);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      toast.success('Draft copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy draft. Please try again.');
    }
  };

  const handleDownload = () => {
    try {
      const blob = new Blob([plainText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'draft.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Draft downloaded!');
    } catch (error) {
      console.error('Failed to download:', error);
      toast.error('Failed to download draft. Please try again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="bg-cream hover:bg-cream/90 text-wine border-gold/30 font-semibold px-8 py-6 text-lg rounded-full shadow-lg transition-all duration-300 hover:scale-105"
        >
          <FileText className="w-5 h-5 mr-2" />
          Draft
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-serif text-3xl text-wine">Your Draft</DialogTitle>
          <DialogDescription className="text-wine/70">
            A consolidated view of all your edited text
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button
            onClick={handleCopy}
            disabled={isLoading || sections.length === 0}
            variant="outline"
            className="flex-1"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </Button>
          <Button
            onClick={handleDownload}
            disabled={isLoading || sections.length === 0}
            variant="outline"
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>

        <ScrollArea className="flex-1 pr-4">
          {isLoading ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-40" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            </div>
          ) : sections.length === 0 ? (
            <Card className="border-wine/20">
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-wine/30" />
                <p className="text-wine/70 font-serif text-lg">
                  No content available yet.
                  <br />
                  Start editing to create your draft!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {(isErrorLetter || isErrorMemories) && (
                <Card className="border-gold/50 bg-gold/5">
                  <CardContent className="py-3 text-sm text-wine/70">
                    ⚠️ Some content loaded from local storage (backend unavailable)
                  </CardContent>
                </Card>
              )}
              
              {sections.map((section, index) => (
                <Card key={index} className="border-wine/20">
                  <CardHeader>
                    <CardTitle className="font-serif text-xl text-wine">
                      {section.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {section.content.map((line, lineIndex) => (
                      <p
                        key={lineIndex}
                        className={`${
                          line === '' ? 'h-2' : 'text-wine/80'
                        } ${lineIndex === 0 && section.title === 'Love Letter' ? 'font-script text-2xl text-wine' : ''}`}
                      >
                        {line}
                      </p>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
