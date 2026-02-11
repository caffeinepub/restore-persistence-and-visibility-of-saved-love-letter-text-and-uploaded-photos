import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetLoveLetter, useSetLoveLetter } from '../hooks/useQueries';
import { saveLastKnownLoveLetter, loadLastKnownLoveLetter } from '../lib/lastKnownContent';
import { toast } from 'sonner';
import { Save, Edit3, Loader2, AlertCircle } from 'lucide-react';

interface LoveLetterSectionProps {
  isEditMode: boolean;
}

export default function LoveLetterSection({ isEditMode }: LoveLetterSectionProps) {
  const { data: loveLetter, isLoading, isError, error } = useGetLoveLetter();
  const setLoveLetterMutation = useSetLoveLetter();
  
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [message, setMessage] = useState('');
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isShowingFallback, setIsShowingFallback] = useState(false);

  // Initialize from localStorage if fetch fails or on first load
  useEffect(() => {
    if (!hasInitialized && !isLoading) {
      if (loveLetter) {
        // Successfully fetched from backend
        setTitle(loveLetter.title);
        setSubtitle(loveLetter.subtitle);
        setMessage(loveLetter.message);
        setHasInitialized(true);
        setIsShowingFallback(false);
        
        // Save to localStorage for future fallback
        saveLastKnownLoveLetter(loveLetter);
      } else if (isError) {
        // Fetch failed, try to load from localStorage
        const lastKnown = loadLastKnownLoveLetter();
        if (lastKnown) {
          setTitle(lastKnown.title);
          setSubtitle(lastKnown.subtitle);
          setMessage(lastKnown.message);
          setIsShowingFallback(true);
        }
        setHasInitialized(true);
      }
    }
  }, [loveLetter, isLoading, isError, hasInitialized]);

  // Update state when new data arrives successfully
  useEffect(() => {
    if (loveLetter && hasInitialized && !isError) {
      setTitle(loveLetter.title);
      setSubtitle(loveLetter.subtitle);
      setMessage(loveLetter.message);
      setIsShowingFallback(false);
      
      // Save to localStorage
      saveLastKnownLoveLetter(loveLetter);
    }
  }, [loveLetter, hasInitialized, isError]);

  // Show error toast but keep existing content
  useEffect(() => {
    if (isError && error && hasInitialized) {
      toast.error('Failed to load love letter. Showing last saved version.');
      console.error('Love letter fetch error:', error);
    }
  }, [isError, error, hasInitialized]);

  const handleSave = async () => {
    try {
      await setLoveLetterMutation.mutateAsync({ title, subtitle, message });
      toast.success('Love letter saved successfully! 💕');
      
      // Save to localStorage immediately after successful save
      saveLastKnownLoveLetter({ title, subtitle, message });
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save love letter. Please try again.');
    }
  };

  // Show loading skeleton only on initial load
  if (isLoading && !hasInitialized) {
    return (
      <section className="relative py-20 px-4 bg-cream">
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'url(/assets/generated/rose-pattern-background.dim_800x600.png)',
            backgroundRepeat: 'repeat',
            backgroundSize: '400px 300px',
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="font-script text-4xl md:text-6xl text-wine mb-4">
              My Love Letter to You
            </h2>
            <div className="w-24 h-1 bg-gold mx-auto rounded-full" />
          </div>

          <Card className="bg-white/80 backdrop-blur-sm border-2 border-wine/10 shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-wine/5 to-gold/5 border-b border-wine/10">
              <Skeleton className="h-8 w-64 bg-wine/10" />
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-center gap-2 text-wine/60 py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="font-serif">Loading your love letter...</span>
              </div>
              <Skeleton className="h-4 w-full bg-wine/10" />
              <Skeleton className="h-4 w-5/6 bg-wine/10" />
              <Skeleton className="h-4 w-4/6 bg-wine/10" />
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-20 px-4 bg-cream">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'url(/assets/generated/rose-pattern-background.dim_800x600.png)',
          backgroundRepeat: 'repeat',
          backgroundSize: '400px 300px',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="font-script text-4xl md:text-6xl text-wine mb-4">
            My Love Letter to You
          </h2>
          <div className="w-24 h-1 bg-gold mx-auto rounded-full" />
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-2 border-wine/10 shadow-2xl rounded-3xl overflow-hidden animate-fade-in">
          <CardHeader className="bg-gradient-to-r from-wine/5 to-gold/5 border-b border-wine/10">
            <CardTitle className="flex items-center gap-2 text-wine font-serif text-2xl">
              <Edit3 className="w-6 h-6 text-gold" />
              {isEditMode ? 'Edit Your Message' : 'A Message From My Heart'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            {(isError || isShowingFallback) && (
              <div className="flex items-center gap-2 p-3 bg-wine/10 border border-wine/20 rounded-lg text-wine text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="font-serif">Showing last saved version. Some changes may not be visible.</span>
              </div>
            )}
            
            {isEditMode ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-wine font-semibold">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="To the Love of My Life"
                    className="border-wine/20 focus:border-gold text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subtitle" className="text-wine font-semibold">Subtitle</Label>
                  <Input
                    id="subtitle"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="A heartfelt message on Valentine's Day"
                    className="border-wine/20 focus:border-gold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message" className="text-wine font-semibold">Your Message</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your heartfelt message here..."
                    rows={12}
                    className="border-wine/20 focus:border-gold resize-none font-serif text-lg leading-relaxed"
                  />
                </div>
                <Button
                  onClick={handleSave}
                  disabled={setLoveLetterMutation.isPending}
                  className="w-full bg-wine hover:bg-wine-dark text-cream font-semibold py-6 text-lg rounded-full shadow-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {setLoveLetterMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      Save Love Letter
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="prose prose-lg max-w-none">
                {message ? (
                  <p className="font-serif text-wine/90 text-lg leading-relaxed whitespace-pre-wrap">
                    {message}
                  </p>
                ) : (
                  <p className="text-wine/50 italic text-center py-12">
                    No message yet. Switch to edit mode to write your love letter.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
