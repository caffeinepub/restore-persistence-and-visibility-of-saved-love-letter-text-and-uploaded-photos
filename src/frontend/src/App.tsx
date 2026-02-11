import { useState } from 'react';
import HeroSection from './components/HeroSection';
import LoveLetterSection from './components/LoveLetterSection';
import MemoriesSection from './components/MemoriesSection';
import ReasonsSection from './components/ReasonsSection';
import FinalSection from './components/FinalSection';
import Footer from './components/Footer';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function App() {
  const [isEditMode, setIsEditMode] = useState(false);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <div className="min-h-screen bg-background">
        <HeroSection isEditMode={isEditMode} setIsEditMode={setIsEditMode} />
        <LoveLetterSection isEditMode={isEditMode} />
        <MemoriesSection isEditMode={isEditMode} />
        <ReasonsSection isEditMode={isEditMode} />
        <FinalSection />
        <Footer />
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
