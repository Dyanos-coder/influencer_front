'use client';

import { useState } from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface Influencer {
  id: string;
  name: string;
  username: string;
  avatar: string;
  niche: string;
  location: string;
  averagePrice: number;
  verified: boolean;
  premium: boolean;
}

interface SavedSearchesProps {
  savedInfluencers: Influencer[];
  onRemove: (id: string) => void;
}

const SavedSearches = ({ savedInfluencers, onRemove }: SavedSearchesProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-card rounded-lg shadow-md mb-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-muted transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon name="BookmarkIcon" size={20} variant="solid" className="text-primary" />
          <span className="font-headline font-semibold text-text-primary">
            Influenceurs Sauvegardés ({savedInfluencers.length})
          </span>
        </div>
        <Icon
          name="ChevronDownIcon"
          size={20}
          variant="outline"
          className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>

      {isExpanded && (
        <div className="p-4 pt-0">
          {savedInfluencers.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <Icon name="BookmarkIcon" size={48} variant="outline" className="mx-auto mb-2 opacity-50" />
              <p>Aucun influenceur sauvegardé</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {savedInfluencers.map((influencer) => (
                <div
                  key={influencer.id}
                  className="bg-muted rounded-lg p-3 hover:shadow-md transition-shadow flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-border">
                    <AppImage 
                      src={influencer.avatar} 
                      alt={influencer.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-headline font-semibold text-text-primary text-sm truncate">
                        {influencer.name}
                      </h4>
                      {influencer.verified && (
                        <Icon name="CheckBadgeIcon" size={14} variant="solid" className="text-brand-accent flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-text-secondary truncate">@{influencer.username}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 bg-brand-primary/10 text-brand-primary rounded">
                        {influencer.niche}
                      </span>
                      <span className="text-xs text-text-tertiary">{influencer.location}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link
                      href={`/influencer/${influencer.id}`}
                      className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                      title="Voir le profil"
                    >
                      <Icon name="EyeIcon" size={16} variant="outline" />
                    </Link>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(influencer.id);
                      }}
                      className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                      title="Retirer des favoris"
                    >
                      <Icon name="TrashIcon" size={16} variant="outline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedSearches;