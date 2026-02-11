import { Heart } from 'lucide-react';

export default function FinalSection() {
  return (
    <section className="relative py-32 px-4 bg-gradient-to-br from-wine via-wine-dark to-wine overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 opacity-10">
        <img src="/assets/generated/decorative-heart-transparent.dim_64x64.png" alt="" className="w-32 h-32 animate-pulse" />
      </div>
      <div className="absolute bottom-10 right-10 opacity-10">
        <img src="/assets/generated/rose-icon-transparent.dim_64x64.png" alt="" className="w-32 h-32 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      <div className="absolute top-1/2 left-1/4 opacity-10">
        <img src="/assets/generated/star-icon-transparent.dim_64x64.png" alt="" className="w-24 h-24 animate-pulse" style={{ animationDelay: '0.5s' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center animate-fade-in">
        <div className="mb-8 flex justify-center">
          <Heart className="w-24 h-24 text-gold fill-gold animate-pulse" />
        </div>
        
        <blockquote className="font-script text-3xl md:text-5xl lg:text-6xl text-cream mb-8 leading-relaxed">
          "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine."
        </blockquote>
        
        <p className="font-serif text-xl md:text-2xl text-cream/80 mb-12">
          — Vkayyy
        </p>

        <div className="space-y-6">
          <p className="font-serif text-2xl md:text-3xl text-gold">
            Happy Valentine's Day, My Love
          </p>
          <p className="font-serif text-lg md:text-xl text-cream/90 max-w-2xl mx-auto">
            Every day with you is a blessing. Thank you for being my partner, my best friend, and the love of my life.
          </p>
        </div>

        {/* Decorative Line */}
        <div className="mt-12 flex items-center justify-center gap-4">
          <div className="w-16 h-0.5 bg-gold/50 rounded-full" />
          <Heart className="w-6 h-6 text-gold fill-gold" />
          <div className="w-16 h-0.5 bg-gold/50 rounded-full" />
        </div>
      </div>
    </section>
  );
}
