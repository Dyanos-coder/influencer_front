import Icon from '@/components/ui/AppIcon';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';

interface TrustBarProps {
    className?: string;
}

interface SecurityBadge {
    id: number;
    name: string;
    description: string;
    icon: string;
}

const TrustBar = ({ className = '' }: TrustBarProps) => {
    const securityBadges: SecurityBadge[] = [
        {
            id: 1,
            name: "Chiffrement SSL",
            description: "Chiffrement SSL 256 bits pour toutes les transmissions de données",
            icon: "ShieldCheckIcon"
        },
        {
            id: 2,
            name: "Conforme RGPD",
            description: "Conformité complète avec les réglementations européennes de protection des données",
            icon: "DocumentCheckIcon"
        },
        {
            id: 3,
            name: "Paiements Vérifiés",
            description: "Traitement de paiement sécurisé avec protection contre la fraude",
            icon: "CreditCardIcon"
        },
        {
            id: 4,
            name: "Support 24/7",
            description: "Support client et surveillance 24h/24 et 7j/7",
            icon: "ChatBubbleLeftRightIcon"
        }
    ];

    const performanceMetrics = [
        {
            value: "99,9%",
            label: "Garantie de Disponibilité",
            description: "Disponibilité fiable de la plateforme",
            icon: 'ServerStackIcon'
        },
        {
            value: "4,9/5",
            label: "Satisfaction Utilisateur",
            description: "Basé sur plus de 2 500 avis",
            icon: 'StarIcon'
        },
        {
            value: "48h",
            label: "Temps de Réponse Moyen",
            description: "Pour les approbations de campagne",
            icon: 'ClockIcon'
        },
        {
            value: "95%",
            label: "Taux de Succès des Campagnes",
            description: "Complétées avec succès",
            icon: 'ChartBarSquareIcon'
        }
    ];

    return (
        <section className={`py-14 bg-card/60 border-b border-border relative overflow-hidden ${className}`}>
            <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 80% 10%, rgba(232,116,75,0.15), transparent 35%), radial-gradient(circle at 10% 80%, rgba(46,139,87,0.12), transparent 30%)' }} />

            <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
                <div className="text-center space-y-3 relative z-10">
                    <Badge variant="outline" className="mx-auto">Confiance & performance</Badge>
                    <h3 className="text-2xl lg:text-3xl font-headline font-bold text-text-primary">
                        Une infrastructure solide pour des campagnes qui performent
                    </h3>
                </div>

                {/* Performance Metrics */}
                <div className="grid md:grid-cols-4 gap-8">
                    {performanceMetrics.map((metric, index) => (
                        <Card key={index} className="bg-popover/80 backdrop-blur-sm border-border/80 hover:shadow-warm-lg transition-all duration-300">
                            <CardContent className="pt-6 pb-6 text-center space-y-3">
                                <div className="mx-auto w-11 h-11 rounded-full bg-brand-primary/15 flex items-center justify-center">
                                    <Icon name={metric.icon as any} size={20} className="text-brand-primary" />
                                </div>
                                <div className="text-4xl font-bold text-brand-primary leading-none">{metric.value}</div>
                                <div className="text-lg font-medium text-text-primary leading-tight">{metric.label}</div>
                                <div className="text-sm text-text-secondary">{metric.description}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Security Badges */}
                <div className="grid md:grid-cols-4 gap-6">
                    {securityBadges.map((badge) => (
                        <Card
                            key={badge.id}
                            className="bg-background/85 text-center border border-border/90 hover:shadow-warm-lg hover:-translate-y-0.5 transition-all duration-300"
                        >
                            <CardContent className="pt-6 pb-6 space-y-4">
                                <div className="w-16 h-16 mx-auto bg-brand-accent/12 rounded-full flex items-center justify-center">
                                    <Icon name={badge.icon as any} size={30} className="text-brand-accent" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-text-primary mb-2">{badge.name}</h3>
                                    <p className="text-sm text-text-secondary">{badge.description}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TrustBar;