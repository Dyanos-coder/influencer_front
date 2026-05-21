'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';
import { authService } from '@/services/authService';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  className?: string;
}

const successStories = [
  {
    id: 1,
    name: "Aminata Kone",
    role: "Influenceuse Mode",
    followers: "45K",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e6851c39-1763295120619.png",
    alt: "Jeune femme africaine aux cheveux naturels portant une robe traditionnelle colorée souriante",
    achievement: "A généré 300% de ROI pour une marque de mode locale"
  },
  {
    id: 2,
    name: "Jojo le Comédien",
    role: "Comédien & Créateur de Contenu",
    followers: "5M",
    image: "https://chic-infos.com/wp-content/uploads/2025/06/pppp.jpg",
    alt: "Jojo le comédien, comédien béninois populaire",
    achievement: "Humoriste béninois qui captive des milliers de personnes avec ses sketchs authentiques et divertissants"
  },
  {
    id: 3,
    name: "Fatou Diallo",
    role: "Créatrice Lifestyle",
    followers: "92K",
    image: "https://images.unsplash.com/photo-1695150525083-56a70a71ac29",
    alt: "Femme africaine confiante aux cheveux tressés en haut blanc décontracté à l'extérieur",
    achievement: "A construit un revenu durable de 610 000 FCFA/mois"
  }
];

const HeroSection = ({ className = '' }: HeroSectionProps) => {
  const router = useRouter();
  const [activeStory, setActiveStory] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStory((prev) => (prev + 1) % successStories.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleNext = () => {
    setActiveStory((prev) => (prev + 1) % successStories.length);
  };

  const handlePrev = () => {
    setActiveStory((prev) => (prev - 1 + successStories.length) % successStories.length);
  };

  const handleCreateCampaign = (e: React.MouseEvent) => {
    e.preventDefault();
    if (authService.isAuthenticated()) {
      router.push('/campaign-creation-studio');
    } else {
      router.push('/auth/login');
    }
  };

  const currentStory = successStories[activeStory];

  return (
    <section className={cn('relative overflow-hidden py-14 lg:py-20', className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-muted" />
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(232,116,75,0.18), transparent 30%), radial-gradient(circle at 80% 15%, rgba(46,139,87,0.16), transparent 28%), radial-gradient(circle at 60% 85%, rgba(212,165,116,0.22), transparent 30%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-8">
            <Badge className="px-4 py-2 text-sm w-fit" variant="secondary">
              <Icon name="SparklesIcon" size={16} />
              Plateforme n°1 influence B2B en Afrique francophone
            </Badge>

            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold text-text-primary leading-tight">
                Des Voix Africaines Authentiques
                <span className="block text-brand-primary">Pour des Marques Qui Veulent Vraiment Impacter</span>
              </h1>

              <p className="text-lg lg:text-xl text-text-secondary leading-relaxed max-w-2xl">
                La plateforme B2B qui connecte les influenceurs ouest-africains vérifiés aux entreprises ambitieuses.
                Lancez des campagnes avec un vrai ancrage culturel, un suivi précis, et des résultats mesurables.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-card/80 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                  <Icon name="ShieldCheckIcon" size={16} className="text-brand-accent" />
                  Influenceurs vérifiés
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card/80 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                  <Icon name="ChartBarIcon" size={16} className="text-brand-primary" />
                  ROI traçable
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card/80 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                  <Icon name="GlobeAltIcon" size={16} className="text-brand-secondary" />
                  Expertise locale
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={() => router.push('/influencer-discovery-engine')}
                className="text-base"
              >
                <Icon name="MagnifyingGlassIcon" size={20} />
                Trouver des Influenceurs
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={handleCreateCampaign}
                className="text-base border-2"
              >
                <Icon name="PlusCircleIcon" size={20} className="text-brand-primary" />
                Créer une Campagne
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <Card className="bg-popover/80 backdrop-blur-sm">
                <CardContent className="pt-5 pb-5 text-center">
                  <p className="text-2xl font-headline font-bold text-brand-primary">2 500+</p>
                  <p className="text-xs text-text-secondary">Influenceurs vérifiés</p>
                </CardContent>
              </Card>

              <Card className="bg-popover/80 backdrop-blur-sm">
                <CardContent className="pt-5 pb-5 text-center">
                  <p className="text-2xl font-headline font-bold text-brand-primary">850+</p>
                  <p className="text-xs text-text-secondary">Entreprises actives</p>
                </CardContent>
              </Card>

              <Card className="bg-popover/80 backdrop-blur-sm">
                <CardContent className="pt-5 pb-5 text-center">
                  <p className="text-2xl font-headline font-bold text-brand-primary">95%</p>
                  <p className="text-xs text-text-secondary">Campagnes réussies</p>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="relative">
            <Card className="overflow-hidden border-border/80 bg-popover/95 backdrop-blur-sm">
              <CardHeader className="pb-4 border-b border-border/70">
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="text-xl">Top Influenceurs</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handlePrev}
                      aria-label="Story précédente"
                    >
                      <Icon name="ChevronLeftIcon" size={18} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handleNext}
                      aria-label="Story suivante"
                    >
                      <Icon name="ChevronRightIcon" size={18} />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-6 animate-fade-in" key={activeStory}>
                <div className="relative h-[320px] rounded-xl overflow-hidden">
                  <AppImage
                    src={currentStory.image}
                    alt={currentStory.alt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                  <div className="absolute top-4 left-4">
                    <Badge variant="warning" className="bg-white/90 text-text-primary border-white/70">
                      {currentStory.followers} abonnés
                    </Badge>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <h4 className="text-white text-xl font-headline font-bold">{currentStory.name}</h4>
                    <p className="text-white/90 text-sm">{currentStory.role}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/60 p-4">
                  <p className="text-text-primary font-medium italic leading-relaxed">
                    "{currentStory.achievement}"
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {successStories.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveStory(index)}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        index === activeStory ? 'w-6 bg-brand-primary' : 'w-2 bg-border hover:bg-text-secondary'
                      )}
                      aria-label={`Aller à la story ${index + 1}`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="hidden lg:block absolute -right-6 top-8 w-24 h-24 rounded-full bg-brand-secondary/30 blur-2xl" />
            <div className="hidden lg:block absolute -left-6 bottom-6 w-28 h-28 rounded-full bg-brand-accent/25 blur-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;