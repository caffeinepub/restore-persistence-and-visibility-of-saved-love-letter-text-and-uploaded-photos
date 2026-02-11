import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useGetAllMemories, useUploadMemory, useDeleteAllMemories } from '../hooks/useQueries';
import { saveLastKnownMemories, loadLastKnownMemories } from '../lib/lastKnownContent';
import { ExternalBlob } from '../backend';
import type { Memory } from '../backend';
import { toast } from 'sonner';
import { Plus, Upload, Image as ImageIcon, Trash2, Clipboard, Loader2, AlertCircle, Heart } from 'lucide-react';

interface MemoriesSectionProps {
  isEditMode: boolean;
}

export default function MemoriesSection({ isEditMode }: MemoriesSectionProps) {
  const { data: memories = [], isLoading, isError, error } = useGetAllMemories();
  const uploadMemoryMutation = useUploadMemory();
  const deleteAllMemoriesMutation = useDeleteAllMemories();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [displayMemories, setDisplayMemories] = useState<Memory[]>([]);
  const [isShowingFallback, setIsShowingFallback] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Initialize from localStorage if fetch fails or on first load
  useEffect(() => {
    if (!hasInitialized && !isLoading) {
      if (memories && memories.length >= 0) {
        // Successfully fetched from backend (even if empty)
        setDisplayMemories(memories);
        setHasInitialized(true);
        setIsShowingFallback(false);
        
        // Save to localStorage for future fallback
        if (memories.length > 0) {
          saveLastKnownMemories(memories);
        }
      } else if (isError) {
        // Fetch failed, try to load from localStorage
        const lastKnown = loadLastKnownMemories();
        if (lastKnown && lastKnown.length > 0) {
          setDisplayMemories(lastKnown);
          setIsShowingFallback(true);
        } else {
          setDisplayMemories([]);
        }
        setHasInitialized(true);
      }
    }
  }, [memories, isLoading, isError, hasInitialized]);

  // Update display when new data arrives successfully
  useEffect(() => {
    if (memories && hasInitialized && !isError) {
      setDisplayMemories(memories);
      setIsShowingFallback(false);
      
      // Save to localStorage
      if (memories.length > 0) {
        saveLastKnownMemories(memories);
      }
    }
  }, [memories, hasInitialized, isError]);

  // Show error toast but keep existing content
  useEffect(() => {
    if (isError && error && hasInitialized) {
      toast.error('Failed to load memories. Showing last saved version.');
      console.error('Memories fetch error:', error);
    }
  }, [isError, error, hasInitialized]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }
      
      setSelectedFile(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !caption.trim()) {
      toast.error('Please select an image and add a caption');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Convert File to ArrayBuffer
      const arrayBuffer = await selectedFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Create ExternalBlob with progress tracking
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(Math.round(percentage));
      });

      // Generate unique ID
      const id = `memory-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      
      // Upload to backend
      await uploadMemoryMutation.mutateAsync({ id, blob, caption: caption.trim() });
      
      toast.success('Memory added successfully! 💕');
      
      // Reset form
      setIsDialogOpen(false);
      setCaption('');
      setSelectedFile(null);
      setUploadProgress(0);
      
      // Clean up preview URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast.error(`Failed to upload memory: ${errorMessage}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllMemoriesMutation.mutateAsync();
      toast.success('All memories deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete memories');
    }
  };

  const handlePastedImage = (file: File) => {
    setSelectedFile(file);
    
    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    
    // Open dialog if not already open
    if (!isDialogOpen) {
      setIsDialogOpen(true);
    }
    
    toast.success('Photo pasted successfully! 💕 Add a caption and upload.');
  };

  // Global paste event listener
  useEffect(() => {
    if (!isEditMode) return;

    const handlePaste = async (e: ClipboardEvent) => {
      // Check if we have clipboard items
      if (!e.clipboardData || !e.clipboardData.items) {
        return;
      }

      // Look for image items in clipboard
      const items = Array.from(e.clipboardData.items);
      const imageItem = items.find(item => 
        item.type.startsWith('image/')
      );

      if (imageItem) {
        e.preventDefault();
        
        try {
          const blob = imageItem.getAsFile();
          if (!blob) {
            throw new Error('Failed to get file from clipboard');
          }
          
          // Validate blob size
          if (blob.size > 10 * 1024 * 1024) {
            toast.error('Pasted image is too large (max 10MB)');
            return;
          }
          
          // Create a proper File object with a name
          const timestamp = Date.now();
          const extension = imageItem.type.split('/')[1] || 'png';
          const fileName = `pasted-image-${timestamp}.${extension}`;
          const file = new File([blob], fileName, { type: imageItem.type });
          
          handlePastedImage(file);
        } catch (error) {
          console.error('Paste error:', error);
          toast.error('Failed to paste image. Please try again.');
        }
      }
    };

    // Add paste listener to document
    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('paste', handlePaste);
    };
  }, [isEditMode, isDialogOpen]);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Show loading skeleton only on initial load
  if (isLoading && !hasInitialized) {
    return (
      <section ref={sectionRef} className="relative py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="font-script text-4xl md:text-6xl text-wine mb-4">
              Our Precious Memories
            </h2>
            <div className="w-24 h-1 bg-gold mx-auto rounded-full" />
          </div>

          <div className="flex items-center justify-center gap-2 text-wine/60 py-12">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="font-serif">Loading your memories...</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden border-2 border-wine/10">
                <Skeleton className="w-full h-64 bg-wine/10" />
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-3/4 bg-wine/10" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="font-script text-4xl md:text-6xl text-wine mb-4">
            Our Precious Memories
          </h2>
          <div className="w-24 h-1 bg-gold mx-auto rounded-full" />
          <p className="mt-4 text-wine/70 font-serif text-lg">
            Every moment with you is a treasure
          </p>
        </div>

        {(isError || isShowingFallback) && (
          <div className="flex items-center justify-center gap-2 p-3 mb-6 bg-wine/10 border border-wine/20 rounded-lg text-wine text-sm max-w-2xl mx-auto">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="font-serif">Showing last saved version. Some changes may not be visible.</span>
          </div>
        )}

        {isEditMode && (
          <div className="flex flex-wrap gap-3 justify-center mb-8 animate-fade-in">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-wine hover:bg-wine-dark text-cream font-semibold rounded-full shadow-lg transition-all duration-300 hover:scale-105">
                  <Plus className="w-5 h-5 mr-2" />
                  Add Memory
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-cream border-2 border-wine/20">
                <DialogHeader>
                  <DialogTitle className="text-wine font-serif text-2xl flex items-center gap-2">
                    <Heart className="w-6 h-6 text-gold" />
                    Add a New Memory
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="photo" className="text-wine font-semibold">Photo</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="photo"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="border-wine/20 focus:border-gold"
                        disabled={isUploading}
                      />
                    </div>
                    {previewUrl && (
                      <div className="mt-2 relative rounded-lg overflow-hidden border-2 border-wine/10">
                        <img 
                          src={previewUrl} 
                          alt="Preview" 
                          className="w-full h-48 object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="caption" className="text-wine font-semibold">Caption</Label>
                    <Input
                      id="caption"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Describe this beautiful moment..."
                      className="border-wine/20 focus:border-gold"
                      disabled={isUploading}
                    />
                  </div>
                  {isUploading && uploadProgress > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-wine/70">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full bg-wine/10 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-wine h-full transition-all duration-300 rounded-full"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <Button
                    onClick={handleUpload}
                    disabled={!selectedFile || !caption.trim() || isUploading}
                    className="w-full bg-wine hover:bg-wine-dark text-cream font-semibold py-6 rounded-full shadow-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 mr-2" />
                        Upload Memory
                      </>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              variant="outline"
              className="border-2 border-wine/20 text-wine hover:bg-wine/5 font-semibold rounded-full shadow-lg transition-all duration-300 hover:scale-105"
              onClick={() => {
                toast.info('💡 Tip: You can paste images directly! Copy an image and press Ctrl+V (or Cmd+V on Mac) anywhere on this page.');
              }}
            >
              <Clipboard className="w-5 h-5 mr-2" />
              Paste to Upload
            </Button>

            {displayMemories.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-2 border-wine/20 text-wine hover:bg-wine/5 font-semibold rounded-full shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    <Trash2 className="w-5 h-5 mr-2" />
                    Delete All
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-cream border-2 border-wine/20">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-wine font-serif text-xl">
                      Delete All Memories?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-wine/70">
                      This action cannot be undone. All your precious memories will be permanently deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="border-wine/20">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAll}
                      className="bg-wine hover:bg-wine-dark text-cream"
                    >
                      Delete All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}

        {displayMemories.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <ImageIcon className="w-20 h-20 text-wine/20 mx-auto mb-4" />
            <p className="text-wine/50 font-serif text-lg">
              {isEditMode 
                ? 'No memories yet. Add your first photo to start building your gallery!'
                : 'No memories to display yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {displayMemories.map((memory) => (
              <Card 
                key={memory.id} 
                className="group overflow-hidden border-2 border-wine/10 hover:border-gold/50 transition-all duration-300 hover:shadow-2xl hover:scale-105"
              >
                <div className="relative h-64 overflow-hidden bg-wine/5">
                  <img
                    src={memory.image.getDirectURL()}
                    alt={memory.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-wine/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <CardContent className="p-4 bg-white">
                  <p className="text-wine/80 font-serif text-center line-clamp-2">
                    {memory.caption}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
