'use client';

import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface ComparisonInfluencer {
  id: string;
  name: string;
  username: string;
  avatar: string;
  avatarAlt: string;
  niche: string;
  followers: number;
  engagementRate: number;
  averagePrice: number;
  rating: number;
  responseTime: string;
  recentCampaigns: number;
  totalFollowers: number;
  socialNetworksCount: number;
}

interface ComparisonPanelProps {
  influencers: ComparisonInfluencer[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

const ComparisonPanel = ({ influencers, onRemove, onClear }: ComparisonPanelProps) => {
  if (influencers.length === 0) return null;

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-warm-lg z-40 transform transition-transform">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Icon name="ScaleIcon" size={24} variant="solid" className="text-primary" />
            <h3 className="font-headline font-bold text-text-primary">
              Comparaison ({influencers.length}/4)
            </h3>
          </div>
          <button
            onClick={onClear}
            className="text-sm text-error hover:text-error/80 font-medium transition-colors"
          >
            Effacer tout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {influencers.map((influencer) => (
            <div key={influencer.id} className="bg-muted rounded-lg p-4 relative">
              <button
                onClick={() => onRemove(influencer.id)}
                className="absolute top-2 right-2 p-1 bg-card hover:bg-error hover:text-white rounded-full transition-colors"
              >
                <Icon name="XMarkIcon" size={16} variant="outline" />
              </button>

              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                  <AppImage src={influencer.avatar} alt={influencer.avatarAlt} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-headline font-semibold text-text-primary text-sm truncate">
                    {influencer.name}
                  </h4>
                  <p className="text-xs text-text-secondary truncate">@{influencer.username}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Abonnés</span>
                  <span className="font-semibold text-brand-accent">{formatNumber(influencer.totalFollowers)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Réseaux</span>
                  <span className="font-semibold text-brand-primary">{influencer.socialNetworksCount}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Prix Moyen</span>
                  <span className="font-semibold text-primary">{influencer.averagePrice.toLocaleString('fr-FR')} XOF</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Note</span>
                  <div className="flex items-center gap-1">
                    <Icon name="StarIcon" size={12} variant="solid" className="text-warning" />
                    <span className="font-semibold text-text-primary">{influencer.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              <a
                href={`/influencer/${influencer.id}`}
                className="mt-3 block w-full px-3 py-2 bg-primary text-white text-center rounded-lg hover:bg-primary/90 transition-colors text-xs font-bold"
              >
                Voir Profil
              </a>
            </div>
          ))}

          {influencers.length < 4 && (
            <div className="bg-muted rounded-lg p-4 border-2 border-dashed border-border flex items-center justify-center">
              <div className="text-center">
                <Icon name="PlusCircleIcon" size={32} variant="outline" className="text-text-secondary mx-auto mb-2" />
                <p className="text-sm text-text-secondary">Ajouter un influenceur</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComparisonPanel;