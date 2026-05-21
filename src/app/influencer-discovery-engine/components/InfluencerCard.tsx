'use client';

import { useState } from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface InfluencerCardProps {
  influencer: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    avatarAlt: string;
    niche: string;
    location: string;
    followers: number;
    engagementRate: number;
    averagePrice: number;
    verified: boolean;
    premium: boolean;
    languages: string[];
    bio: string;
    recentCampaigns: number;
    rating: number;
    responseTime: string;
    coverImage?: string;
    totalFollowers: number;
    socialNetworksCount: number;
  };
  onCompare: (id: string) => void;
  onSave: (id: string) => void;
  isComparing: boolean;
  isSaved: boolean;
}

const InfluencerCard = ({ influencer, onCompare, onSave, isComparing, isSaved }: InfluencerCardProps) => {
  const [showQuickView, setShowQuickView] = useState(false);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="bg-card rounded-xl shadow-sm hover:shadow-warm-lg transition-all duration-300 overflow-hidden group border border-border/50">
      {/* Cover Image Area */}
      <div className="relative h-32 bg-muted overflow-hidden">
        {influencer.coverImage ? (
          <AppImage
            src={influencer.coverImage}
            alt="Cover"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-primary/10 via-brand-accent/5 to-brand-secondary/10 flex items-center justify-center">
            <Icon name="PhotoIcon" size={48} className="text-brand-primary/20" />
          </div>
        )}

        <div className="absolute top-3 right-3 flex gap-2 z-10">
          <button
            onClick={(e) => { e.stopPropagation(); onSave(influencer.id); }}
            className={`p-2 rounded-full backdrop-blur-md transition-all ${isSaved ? 'bg-brand-accent text-white shadow-lg' : 'bg-white/90 text-text-primary hover:bg-white shadow-sm'
              }`}
            aria-label={isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Icon name="BookmarkIcon" size={18} variant={isSaved ? 'solid' : 'outline'} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onCompare(influencer.id); }}
            className={`p-2 rounded-full backdrop-blur-md transition-all ${isComparing ? 'bg-primary text-white shadow-lg' : 'bg-white/90 text-text-primary hover:bg-white shadow-sm'
              }`}
            aria-label={isComparing ? 'Retirer de la comparaison' : 'Ajouter à la comparaison'}
          >
            <Icon name="ScaleIcon" size={18} variant={isComparing ? 'solid' : 'outline'} />
          </button>
        </div>

        <div className="absolute top-3 left-3 flex gap-2 z-10">
          {influencer.verified && (
            <span className="px-2 py-1 bg-brand-accent/90 backdrop-blur-sm text-white text-xs font-bold rounded-full flex items-center gap-1 shadow-sm">
              <Icon name="CheckBadgeIcon" size={14} variant="solid" />
              Vérifié
            </span>
          )}
          
        </div>
      </div>

      <div className="px-4 pb-4 relative">
        {/* Avatar Overlap */}
        <div className="-mt-12 mb-3 relative inline-block">
          <div className="w-24 h-24 rounded-full border-4 border-card overflow-hidden shadow-md bg-card">
            <AppImage
              src={influencer.avatar}
              alt={influencer.avatarAlt}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="font-headline font-bold text-text-primary text-lg leading-tight mb-1 truncate">{influencer.name}</h3>
            <p className="text-sm text-text-secondary font-medium">@{influencer.username}</p>
          </div>
          <div className="flex items-center gap-1 bg-warning/10 px-2 py-1 rounded-lg">
            <Icon name="StarIcon" size={14} variant="solid" className="text-warning" />
            <span className="text-sm font-bold text-text-primary">{influencer.rating.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="px-2.5 py-1 bg-brand-primary/10 text-brand-primary text-xs font-bold rounded-md">
            {influencer.niche}
          </span>
          <span className="flex items-center gap-1 text-xs text-text-secondary font-medium">
            <Icon name="MapPinIcon" size={14} variant="outline" className="text-text-tertiary" />
            {influencer.location}
          </span>
        </div>

        <p className="text-sm text-text-secondary mb-4 line-clamp-2 h-10">{influencer.bio}</p>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-muted/50 rounded-lg p-3 border border-border/50">
            <div className="flex items-center gap-1.5 mb-1 text-text-secondary">
              <Icon name="UsersIcon" size={14} variant="solid" className="text-text-tertiary" />
              <span className="text-xs font-medium">Abonnés</span>
            </div>
            <p className="font-headline font-bold text-brand-accent text-sm">{formatNumber(influencer.totalFollowers)}</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border/50">
            <div className="flex items-center gap-1.5 mb-1 text-text-secondary">
              <Icon name="GlobeAltIcon" size={14} variant="solid" className="text-text-tertiary" />
              <span className="text-xs font-medium">Réseaux</span>
            </div>
            <p className="font-headline font-bold text-brand-primary">{influencer.socialNetworksCount}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 pt-4 border-t border-border/50">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-tertiary font-bold mb-0.5">Prix Moyen</p>
            <p className="font-headline font-bold text-brand-primary text-lg">
              {influencer.averagePrice.toLocaleString('fr-FR')} <span className="text-xs font-medium text-text-secondary">XOF</span>
            </p>
          </div>
        </div>

        <Link
          href={`/influencer/${influencer.id}`}
          className="block w-full px-3 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 hover:shadow-brand-sm transition-all text-sm font-bold text-center"
        >
          Voir Profil
        </Link>
      </div>

      {showQuickView && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowQuickView(false)}>
          <div className="bg-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            {/* Quick view re-uses avatar but maybe should use cover too? Keeping it simple for now or copying the cover header style? */}
            {/* Keeping functionality implies simple content update. Design of QuickView can stay similar or upgrade. Let's keep it functional. */}
            <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
              <h3 className="font-headline font-bold text-text-primary text-xl">Profil Complet</h3>
              <button
                onClick={() => setShowQuickView(false)}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <Icon name="XMarkIcon" size={24} variant="outline" />
              </button>
            </div>
            {/* ... Rest of QuickView content ... reusing existing structure inside */}
            <div className="p-6">
              <div className="flex items-start gap-5 mb-8">
                <div className="w-24 h-24 rounded-full overflow-hidden flex-shrink-0 border-4 border-muted shadow-inner">
                  <AppImage src={influencer.avatar} alt={influencer.avatarAlt} className="w-full h-full object-cover" />
                </div>
                {/* ... */}
                <div className="flex-1 space-y-1">
                  <h4 className="font-headline font-bold text-text-primary text-2xl">{influencer.name}</h4>
                  <p className="text-text-secondary font-medium">@{influencer.username}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {influencer.verified && (
                      <span className="px-2 py-1 bg-brand-accent/10 text-brand-accent text-xs font-bold rounded-full flex items-center gap-1">
                        <Icon name="CheckBadgeIcon" size={14} variant="solid" />
                        Vérifié
                      </span>
                    )}
                    {/* ... */}
                  </div>
                </div>
              </div>
              {/* ... Rest is mostly text content, omitting full replacement for brevity in this chunk if possible? No, replace entire component body is cleaner */}
              <div className="space-y-6">
                <div>
                  <h5 className="font-headline font-bold text-text-primary mb-2 text-lg">Bio</h5>
                  <p className="text-text-secondary leading-relaxed">{influencer.bio}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/30 rounded-xl p-5 border border-border/50">
                    <p className="text-sm text-text-secondary mb-1 font-medium">Campagnes</p>
                    <p className="font-headline font-bold text-text-primary text-3xl">{influencer.recentCampaigns}</p>
                  </div>
                  <div className="bg-muted/30 rounded-xl p-5 border border-border/50">
                    <p className="text-sm text-text-secondary mb-1 font-medium">Note Clients</p>
                    <div className="flex items-center gap-2">
                      <Icon name="StarIcon" size={24} variant="solid" className="text-warning" />
                      <p className="font-headline font-bold text-text-primary text-3xl">
                        {influencer.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-headline font-bold text-text-primary mb-3 text-lg">Langues</h5>
                  <div className="flex flex-wrap gap-2">
                    {influencer.languages.map((lang) => (
                      <span key={lang} className="px-4 py-1.5 bg-muted text-text-primary rounded-full text-sm font-medium">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-border bg-muted/20 flex justify-end">
              <Link
                href={`/influencer/${influencer.id}`}
                className="px-6 py-2.5 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 font-bold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                Voir Profil Complet
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfluencerCard;