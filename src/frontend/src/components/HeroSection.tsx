import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetLoveLetter } from '../hooks/useQueries';
import DraftDialog from './DraftDialog';
import PublishDialog from './PublishDialog';
import { sanitizeSlug } from '@/lib/domainSlug';

interface HeroSectionProps {
  isEditMode: boolean;
  setIsEditMode: (value: boolean) => void;
}

export default function HeroSection({ isEditMode, setIsEditMode }: HeroSectionProps) {
  const { data: loveLetter } = useGetLoveLetter();

  // Generate a default slug from the love letter title
  const defaultSlug = loveLetter?.title 
    ? sanitizeSlug(loveLetter.title)
    : 'my-valentine';

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-wine">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'url(/assets/generated/heart-pattern-overlay-transparent.dim_400x400.png)',
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
        }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-wine via-wine-dark to-wine opacity-90" />

      {/* Content */}
      <div className="relative z-10 text-center px-4 py-20 max-w-4xl mx-auto animate-fade-in">
        <div className="mb-8 flex justify-center">
          <Heart className="w-20 h-20 text-gold fill-gold animate-pulse" />
        </div>
        
        <h1 className="font-script text-5xl md:text-7xl lg:text-8xl text-cream mb-6 leading-tight">
          {loveLetter?.title || 'To the Love of My Life'}
        </h1>
        
        <p className="font-serif text-xl md:text-2xl text-cream/90 mb-12 max-w-2xl mx-auto">
          {loveLetter?.subtitle || 'A heartfelt message on Valentine\'s Day'}
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <Button
            onClick={() => setIsEditMode(!isEditMode)}
            variant={isEditMode ? 'default' : 'outline'}
            className="bg-gold hover:bg-gold-dark text-wine font-semibold px-8 py-6 text-lg rounded-full shadow-lg transition-all duration-300 hover:scale-105"
          >
            {isEditMode ? 'View Mode' : 'Edit Mode'}
          </Button>
          
          <PublishDialog isEditMode={isEditMode} defaultSlug={defaultSlug} />
          
          <DraftDialog />
        </div>

        {/* Decorative Hearts */}
        <div className="absolute top-10 left-10 opacity-20">
          <img src="/assets/generated/decorative-heart-transparent.dim_64x64.png" alt="" className="w-16 h-16" />
        </div>
        <div className="absolute bottom-10 right-10 opacity-20">
          <img src="/assets/generated/decorative-heart-transparent.dim_64x64.png" alt="" className="w-16 h-16" />
        </div>
      </div>
    </section>
  );
}
