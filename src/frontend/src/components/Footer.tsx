import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-wine-dark py-8 px-4 border-t border-gold/20">
      <div className="max-w-7xl mx-auto text-center">
        <p className="text-cream/80 font-serif flex items-center justify-center gap-2 flex-wrap">
          © 2025. Built with <Heart className="w-4 h-4 text-gold fill-gold inline animate-pulse" /> using{' '}
          <a 
            href="https://caffeine.ai" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-gold hover:text-gold-light transition-colors underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
