import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useGetAllReasons, useAddReason } from '../hooks/useQueries';
import { toast } from 'sonner';
import { Plus, Heart, Sparkles } from 'lucide-react';

interface ReasonsSectionProps {
  isEditMode: boolean;
}

const iconOptions = [
  { value: 'heart', label: 'Heart', icon: '/assets/generated/decorative-heart-transparent.dim_64x64.png' },
  { value: 'rose', label: 'Rose', icon: '/assets/generated/rose-icon-transparent.dim_64x64.png' },
  { value: 'star', label: 'Star', icon: '/assets/generated/star-icon-transparent.dim_64x64.png' },
];

export default function ReasonsSection({ isEditMode }: ReasonsSectionProps) {
  const { data: reasons = [] } = useGetAllReasons();
  const addReasonMutation = useAddReason();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [text, setText] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('heart');

  const handleAdd = async () => {
    if (!text) {
      toast.error('Please enter a reason');
      return;
    }

    try {
      const id = `reason-${Date.now()}`;
      await addReasonMutation.mutateAsync({ id, text, icon: selectedIcon });
      
      toast.success('Reason added successfully! 💕');
      setIsDialogOpen(false);
      setText('');
      setSelectedIcon('heart');
    } catch (error) {
      toast.error('Failed to add reason');
    }
  };

  const getIconPath = (iconName: string) => {
    const icon = iconOptions.find(opt => opt.value === iconName);
    return icon?.icon || iconOptions[0].icon;
  };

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

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="font-script text-4xl md:text-6xl text-wine mb-4">
            Reasons I Love You
          </h2>
          <div className="w-24 h-1 bg-gold mx-auto rounded-full mb-6" />
          <p className="text-wine/80 text-lg font-serif max-w-2xl mx-auto">
            There are countless reasons, but here are some of my favorites
          </p>
        </div>

        {isEditMode && (
          <div className="flex justify-center mb-8">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-wine hover:bg-wine-dark text-cream font-semibold px-8 py-6 text-lg rounded-full shadow-lg transition-all duration-300 hover:scale-105">
                  <Plus className="w-5 h-5 mr-2" />
                  Add Reason
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-cream border-wine/20">
                <DialogHeader>
                  <DialogTitle className="text-wine font-script text-3xl">Add a Reason</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason-text" className="text-wine font-semibold">Reason</Label>
                    <Input
                      id="reason-text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Your smile brightens my day..."
                      className="border-wine/20 focus:border-gold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="icon" className="text-wine font-semibold">Icon</Label>
                    <Select value={selectedIcon} onValueChange={setSelectedIcon}>
                      <SelectTrigger className="border-wine/20 focus:border-gold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              <img src={option.icon} alt={option.label} className="w-6 h-6" />
                              <span>{option.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleAdd}
                    disabled={addReasonMutation.isPending || !text}
                    className="w-full bg-wine hover:bg-wine-dark text-cream font-semibold py-6 rounded-full"
                  >
                    <Heart className="w-5 h-5 mr-2" />
                    {addReasonMutation.isPending ? 'Adding...' : 'Add Reason'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {reasons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reasons.map((reason, index) => (
              <Card 
                key={reason.id}
                className="bg-white/90 backdrop-blur-sm border-2 border-wine/10 shadow-lg rounded-2xl overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-wine/10 to-gold/10 rounded-full flex items-center justify-center">
                    <img 
                      src={getIconPath(reason.icon)} 
                      alt="" 
                      className="w-10 h-10"
                    />
                  </div>
                  <p className="text-wine font-serif text-lg leading-relaxed">
                    {reason.text}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/90 backdrop-blur-sm border-2 border-wine/10 shadow-lg rounded-2xl p-12">
            <div className="text-center">
              <Sparkles className="w-16 h-16 text-wine/30 mx-auto mb-4" />
              <p className="text-wine/60 font-serif text-lg">
                {isEditMode 
                  ? 'Click "Add Reason" to share why you love them'
                  : 'No reasons yet. Switch to edit mode to add some.'}
              </p>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}
