'use client';

import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

interface CampaignCardProps {
    campaign: {
        id: string;
        title: string;
        company: string;
        description: string;
        category: string;
        budget: number;
        deadline: string;
        image: string;
        requiredFollowers: number;
        engagementRate: number;
        applicants: number;
        status: 'open' | 'closing-soon' | 'full';
    };
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    };

    const getDaysRemaining = (deadline: string) => {
        const today = new Date();
        const endDate = new Date(deadline);
        const diffTime = endDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const daysRemaining = getDaysRemaining(campaign.deadline);
    const isClosingSoon = daysRemaining <= 7;

    return (
        <div className="bg-card rounded-xl shadow-warm-md hover:shadow-warm-lg transition-all duration-300 overflow-hidden group">
            {/* Campaign Image */}
            <div className="relative h-48 overflow-hidden">
                <AppImage
                    src={campaign.image}
                    alt={campaign.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                {/* Status Badge */}
                {campaign.status === 'closing-soon' && (
                    <div className="absolute top-3 right-3 px-3 py-1 bg-warning text-white rounded-full text-xs font-bold flex items-center gap-1">
                        <Icon name="ClockIcon" size={14} />
                        Bientôt fermée
                    </div>
                )}
                {campaign.status === 'full' && (
                    <div className="absolute top-3 right-3 px-3 py-1 bg-error text-white rounded-full text-xs font-bold">
                        Complet
                    </div>
                )}

                {/* Category Badge */}
                <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-text-primary rounded-full text-xs font-semibold">
                    {campaign.category}
                </div>
            </div>

            {/* Campaign Content */}
            <div className="p-5">
                {/* Company */}
                <p className="text-sm text-text-secondary mb-2 flex items-center gap-2">
                    <Icon name="BuildingOfficeIcon" size={16} className="text-brand-primary" />
                    {campaign.company}
                </p>

                <h3 className="font-headline font-bold text-text-primary text-lg mb-2 line-clamp-2 group-hover:text-brand-accent transition-colors">
                    {campaign.title}
                </h3>

                <p className="text-sm text-text-secondary mb-4 line-clamp-2">
                    {campaign.description}
                </p>

                {/* Footer Info */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-text-secondary mb-1">Budget</p>
                            <p className="text-lg font-headline font-bold text-brand-primary">
                                {campaign.budget.toLocaleString('fr-FR')} XOF
                            </p>
                        </div>
                    </div>

                    {/* Deadline */}
                    <div className={`flex items-center gap-2 text-sm ${isClosingSoon ? 'text-warning' : 'text-text-secondary'}`}>
                        <Icon name="CalendarIcon" size={16} />
                        <span>Candidatures jusqu'au {formatDate(campaign.deadline)}</span>
                    </div>

                    {/* View Details Button */}
                    <Link
                        href={`/campaigns/${campaign.id}`}
                        className="block w-full px-4 py-3 bg-brand-accent text-white rounded-lg font-bold text-center hover:shadow-brand-lg transition-all"
                    >
                        Voir les détails
                    </Link>
                </div>
            </div>
        </div>
    );
}