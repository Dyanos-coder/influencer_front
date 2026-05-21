import Icon from '@/components/ui/AppIcon';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface ValuePropositionProps {
  className?: string;
}

interface UserType {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  benefits: string[];
  ctaText: string;
  ctaLink: string;
  icon: string;
  tone: 'influencers' | 'businesses';
}

const toneStyles = {
  influencers: {
    glow: 'from-brand-primary/12 to-transparent',
    cardHover: 'hover:border-brand-primary/35',
    iconWrap: 'bg-brand-primary/15',
    iconText: 'text-brand-primary',
    subtitle: 'text-brand-primary',
    checkWrap: 'bg-brand-primary/10 group-hover/item:bg-brand-primary',
    checkText: 'text-brand-primary group-hover/item:text-white',
    cta: 'bg-brand-primary hover:brightness-110',
  },
  businesses: {
    glow: 'from-brand-accent/12 to-transparent',
    cardHover: 'hover:border-brand-accent/35',
    iconWrap: 'bg-brand-accent/15',
    iconText: 'text-brand-accent',
    subtitle: 'text-brand-accent',
    checkWrap: 'bg-brand-accent/10 group-hover/item:bg-brand-accent',
    checkText: 'text-brand-accent group-hover/item:text-white',
    cta: 'bg-brand-accent hover:brightness-110',
  },
};

const ValueProposition = ({ className = '' }: ValuePropositionProps) => {
  const userTypes: UserType[] = [
    {
      id: 'influencers',
      title: 'Pour les Influenceurs',
      subtitle: 'Monétisez Votre Voix Authentique',
      description: 'Transformez votre présence sociale en revenu durable avec des opportunités de campagnes professionnelles d\'entreprises vérifiées.',
      benefits: [
        'Accès à des partenariats avec des marques premium',
        'Rémunération équitable et tarification transparente',
        'Ressources de développement professionnel',
        'Traitement de paiement sécurisé',
        'Analyses et statistiques de performance'
      ],
      ctaText: 'Commencez à Gagner Aujourd\'hui',
      ctaLink: '/professional-dashboards',
      icon: 'UserGroupIcon',
      tone: 'influencers'
    },
    {
      id: 'businesses',
      title: 'Pour les Entreprises',
      subtitle: 'Atteignez des Audiences Africaines Authentiques',
      description: 'Connectez-vous avec des influenceurs vérifiés qui comprennent votre marché et peuvent générer des résultats mesurables pour votre marque.',
      benefits: [
        'Réseau d\'influenceurs vérifiés',
        'Expertise culturelle et insights locaux',
        'Outils de gestion de campagne',
        'Suivi de ROI et analyses',
        'Support de compte dédié'
      ],
      ctaText: 'Lancez Votre Campagne',
      ctaLink: '/campaign-creation-studio',
      icon: 'BuildingOfficeIcon',
      tone: 'businesses'
    },

  ];

  return (
    <section className={`py-20 bg-background relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, rgba(232,116,75,0.16), transparent 30%), radial-gradient(circle at 90% 70%, rgba(46,139,87,0.14), transparent 32%)' }} />

      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <Badge className="mx-auto w-fit" variant="outline">
            Pour influenceurs et entreprises
          </Badge>
          <h2 className="text-3xl lg:text-5xl font-bold text-text-primary">
            Conçu pour Chaque Acteur de l'Écosystème
          </h2>
          <p className="text-lg text-text-secondary max-w-3xl mx-auto">
            Que vous soyez un influenceur cherchant à monétiser votre audience ou une entreprise recherchant une portée authentique,
            Clap Influence dispose des outils dont vous avez besoin pour réussir.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {userTypes.map((userType) => (
            <Card
              key={userType.id}
              className={cn(
                'relative group overflow-hidden border border-border shadow-warm-md hover:shadow-warm-lg transition-all duration-300',
                toneStyles[userType.tone].cardHover
              )}
            >
              {/* Decorative Gradient Background on Hover */}
              <div className={cn('absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none', toneStyles[userType.tone].glow)} />

              <CardContent className="relative z-10 space-y-8 flex flex-col h-full pt-8 pb-8">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="space-y-4 flex-1">
                    <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300', toneStyles[userType.tone].iconWrap)}>
                      <Icon
                        name={userType.icon as any}
                        size={28}
                        className={toneStyles[userType.tone].iconText}
                      />
                    </div>
                    <h3 className="text-3xl font-headline font-bold text-text-primary">{userType.title}</h3>
                  </div>
                </div>

                <div className="space-y-4 flex-grow">
                  <p className={cn('text-lg font-medium', toneStyles[userType.tone].subtitle)}>{userType.subtitle}</p>
                  <p className="text-text-secondary leading-relaxed">
                    {userType.description}
                  </p>
                </div>

                {/* Benefits */}
                <div className="space-y-4 py-4 border-t border-border/50">
                  {userType.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start space-x-3 group/item">
                      <div className={cn('mt-0.5 rounded-full p-0.5 transition-colors duration-200', toneStyles[userType.tone].checkWrap, toneStyles[userType.tone].checkText)}>
                        <Icon
                          name="CheckIcon"
                          size={14}
                          className="stroke-2"
                        />
                      </div>
                      <span className="text-text-primary text-sm font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="pt-4 mt-auto">
                  <Link
                    href={userType.ctaLink}
                    className={cn('block w-full text-center px-6 py-4 text-white rounded-xl font-bold hover:shadow-lg active:scale-95 transition-all duration-200', toneStyles[userType.tone].cta)}
                  >
                    {userType.ctaText}
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;