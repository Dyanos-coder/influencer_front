'use client';

import { useState, useEffect } from 'react';
import SearchFilters, { FilterState } from './SearchFilters';
import InfluencerCard from './InfluencerCard';
import ComparisonPanel from './ComparisonPanel';
import SavedSearches from './SavedSearches';
import Icon from '@/components/ui/AppIcon';
import { profileService } from '@/services/profileService';

interface Influencer {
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
}

const DiscoveryInteractive = () => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    niches: [],
    audienceSize: [],
    engagementRate: [],
    location: [],
    language: [],
    priceRange: [],
    verificationStatus: []
  });
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [comparisonList, setComparisonList] = useState<string[]>([]);
  const [savedInfluencers, setSavedInfluencers] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const ITEMS_PER_PAGE = 25;

  useEffect(() => {
    setIsHydrated(true);
    loadInfluencers();
    // Load saved influencers from localStorage
    const saved = localStorage.getItem('savedInfluencers');
    if (saved) {
      try {
        setSavedInfluencers(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading saved influencers:', e);
      }
    }
  }, []);

  const loadInfluencers = async () => {
    try {
      setLoading(true);
      setError(null);
      const profiles = await profileService.searchInfluencers();
      
      // Transform backend data to frontend format
      const transformedProfiles = profiles.map((profile: any) => {
        const stats = profile.statistics || {};
        const socialLinks = profile.social_links || {};
        
        // Extract username from email or social links
        const username = socialLinks.instagram || 
                        socialLinks.tiktok || 
                        profile.email?.split('@')[0] || 
                        profile.full_name?.toLowerCase().replace(/\s+/g, '') || 
                        'user';
        
        // Calculer le nombre total d'abonnés et le nombre de réseaux sociaux
        let totalFollowers = 0;
        let socialNetworksCount = 0;
        
        const socialPlatforms = [
          'youtube_followers',
          'instagram_followers',
          'tiktok_followers',
          'facebook_followers',
          'twitter_followers'
        ];
        
        // Debug: afficher les stats pour chaque profil
        console.log(`📊 Stats pour ${profile.full_name}:`, stats);
        console.log(`🔗 Social links:`, socialLinks);
        
        socialPlatforms.forEach(platform => {
          if (stats[platform] && stats[platform] > 0) {
            console.log(`  ✅ ${platform}: ${stats[platform]}`);
            totalFollowers += stats[platform];
            socialNetworksCount++;
          }
        });
        
        // Si social_links est un array, compter les liens
        if (Array.isArray(socialLinks) && socialLinks.length > 0) {
          // Compter seulement les liens avec des URLs valides
          const validLinksCount = socialLinks.filter(link => 
            link && (typeof link === 'string' ? link.trim() : link.url?.trim())
          ).length;
          
          // Utiliser le maximum entre les stats et les liens
          if (validLinksCount > socialNetworksCount) {
            console.log(`  ⚠️ Plus de liens (${validLinksCount}) que de stats (${socialNetworksCount})`);
            socialNetworksCount = validLinksCount;
          }
        } else if (socialLinks && typeof socialLinks === 'object') {
          // Si c'est un objet, compter les clés avec des valeurs
          const validLinksCount = Object.values(socialLinks).filter(v => v && String(v).trim()).length;
          if (validLinksCount > socialNetworksCount) {
            console.log(`  ⚠️ Plus de liens (${validLinksCount}) que de stats (${socialNetworksCount})`);
            socialNetworksCount = validLinksCount;
          }
        }
        
        console.log(`  Total: ${totalFollowers} followers sur ${socialNetworksCount} réseaux`);
        
        return {
          id: profile.id,
          name: profile.full_name || 'Influenceur',
          username: username,
          avatar: stats.profile_image || '/default-avatar.png',
          avatarAlt: `Photo de ${profile.full_name || 'influenceur'}`,
          niche: profile.categories?.split(',')[0]?.trim() || 'Lifestyle',
          location: stats.location || 'Bénin',
          followers: stats.followers || 0,
          engagementRate: stats.engagement_rate || 0,
          averagePrice: profile.min_rate || 0,
          verified: profile.verification_status === 'verified',
          premium: stats.premium || false,
          languages: stats.languages || ['Français'],
          bio: profile.bio || '',
          recentCampaigns: stats.recent_campaigns || 0,
          rating: stats.rating || 4.5,
          responseTime: stats.response_time || '24h',
          coverImage: stats.cover_image,
          totalFollowers: totalFollowers,
          socialNetworksCount: socialNetworksCount
        };
      });
      
      setInfluencers(transformedProfiles);
    } catch (err) {
      setError('Impossible de charger les influenceurs. Veuillez réessayer.');
      console.error('Error loading influencers:', err);
    } finally {
      setLoading(false);
    }
  };
 
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleCompare = (id: string) => {
    if (!isHydrated) return;

    setComparisonList((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSave = (id: string) => {
    if (!isHydrated) return;

    setSavedInfluencers((prev) => {
      const newSaved = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      // Save to localStorage
      localStorage.setItem('savedInfluencers', JSON.stringify(newSaved));
      return newSaved;
    });
  };

  const handleRemoveFromComparison = (id: string) => {
    setComparisonList((prev) => prev.filter((item) => item !== id));
  };

  const handleClearComparison = () => {
    setComparisonList([]);
  };

  const handleRemoveSaved = (id: string) => {
    handleSave(id); // Reuse the same logic to toggle saved state
  };

  const savedInfluencersData = influencers.filter((inf) => savedInfluencers.includes(inf.id));

  const filteredInfluencers = influencers.filter((influencer) => {
    // Search query filter
    if (filters.searchQuery && !influencer.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
      !influencer.username.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
      !influencer.niche.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
      return false;
    }

    // Niche filter
    if (filters.niches.length > 0) {
      const nicheMatch = filters.niches.some(niche => {
        const nicheMap: Record<string, string[]> = {
          'fashion': ['mode', 'style', 'fashion'],
          'beauty': ['beauté', 'cosmétiques', 'beauty', 'maquillage'],
          'food': ['cuisine', 'gastronomie', 'food', 'chef'],
          'tech': ['technologie', 'tech', 'innovation'],
          'lifestyle': ['style de vie', 'lifestyle'],
          'fitness': ['fitness', 'santé', 'sport', 'coach'],
          'travel': ['voyage', 'tourisme', 'travel'],
          'business': ['business', 'entrepreneuriat', 'entrepreneur']
        };
        const keywords = nicheMap[niche] || [niche];
        return keywords.some(keyword => influencer.niche.toLowerCase().includes(keyword));
      });
      if (!nicheMatch) return false;
    }

    // Location filter (now filtering by all countries)
    if (filters.location.length > 0) {
      const locationMatch = filters.location.some(loc => {
        // Normalize the country id to match location string (remove accents, lowercase, etc.)
        const normalizeString = (str: string): string => {
          return str
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');
        };
        
        const normalizedLoc = normalizeString(loc);
        const normalizedInfluencerLoc = normalizeString(influencer.location);
        
        // Check if the influencer's location contains the selected country
        return normalizedInfluencerLoc.includes(normalizedLoc) || normalizedLoc.includes(normalizedInfluencerLoc);
      });
      if (!locationMatch) return false;
    }

    // Price range filter
    if (filters.priceRange.length > 0) {
      const priceMatch = filters.priceRange.some(range => {
        switch(range) {
          case 'budget': return influencer.averagePrice >= 50000 && influencer.averagePrice <= 200000;
          case 'mid': return influencer.averagePrice > 200000 && influencer.averagePrice <= 500000;
          case 'premium': return influencer.averagePrice > 500000 && influencer.averagePrice <= 1000000;
          case 'luxury': return influencer.averagePrice > 1000000;
          default: return true;
        }
      });
      if (!priceMatch) return false;
    }

    return true;
  });

  const totalPages = Math.ceil(filteredInfluencers.length / ITEMS_PER_PAGE);
  const paginatedInfluencers = filteredInfluencers.slice(0, currentPage * ITEMS_PER_PAGE);
  const hasMore = currentPage < totalPages;

  const loadMore = () => {
    if (hasMore) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const comparisonInfluencers = influencers.filter((inf) => comparisonList.includes(inf.id));

  if (!isHydrated || loading) {
    return (
      <div className="min-h-screen bg-background pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
              <div className="h-96 bg-muted rounded"></div>
              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) =>
                  <div key={i} className="h-96 bg-muted rounded"></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>);
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-16">
            <Icon name="ExclamationTriangleIcon" size={64} variant="outline" className="text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
              Erreur de chargement
            </h3>
            <p className="text-text-secondary mb-4">{error}</p>
            <button
              onClick={loadInfluencers}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-headline font-bold text-text-primary mb-3">
            Découvrez Votre Influenceur Idéal
          </h1>
          <p className="text-lg text-text-secondary">
            Explorez notre réseau d'influenceur{influencers.length > 1 ? 's' : ''} vérifié{influencers.length > 1 ? 's' : ''}.
          </p>
        </div>

        <SavedSearches 
          savedInfluencers={savedInfluencersData}
          onRemove={handleRemoveSaved}
        />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors">

              <Icon name="AdjustmentsHorizontalIcon" size={20} variant="outline" />
              <span className="font-medium">Filtres</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-sm text-text-secondary">Trier par:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary">

                <option value="relevance">Pertinence</option>
                <option value="followers">Abonnés</option>
                <option value="engagement">Engagement</option>
                <option value="price-low">Prix (Bas → Élevé)</option>
                <option value="price-high">Prix (Élevé → Bas)</option>
                <option value="rating">Note</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-card hover:bg-muted'}`
              }>

              <Icon name="Squares2X2Icon" size={20} variant={viewMode === 'grid' ? 'solid' : 'outline'} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-card hover:bg-muted'}`
              }>

              <Icon name="ListBulletIcon" size={20} variant={viewMode === 'list' ? 'solid' : 'outline'} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sticky Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
            <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
              <SearchFilters onFilterChange={handleFilterChange} />
            </div>
          </div>

          {/* Scrollable Results Area */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-text-secondary">
                {filteredInfluencers.length} influenceur(s) trouvé(s)
              </p>
              {savedInfluencers.length > 0 &&
                <button className="text-sm text-primary hover:text-primary/80 font-medium transition-colors flex items-center gap-2">
                  <Icon name="BookmarkIcon" size={16} variant="solid" />
                  {savedInfluencers.length} sauvegardé(s)
                </button>
              }
            </div>

            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {paginatedInfluencers.map((influencer) =>
                <InfluencerCard
                  key={influencer.id}
                  influencer={influencer}
                  onCompare={handleCompare}
                  onSave={handleSave}
                  isComparing={comparisonList.includes(influencer.id)}
                  isSaved={savedInfluencers.includes(influencer.id)} />

              )}
            </div>

            {hasMore && paginatedInfluencers.length > 0 && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={loadMore}
                  className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all font-bold shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  Afficher plus d'influenceurs
                  <Icon name="ChevronDownIcon" size={20} variant="outline" />
                </button>
              </div>
            )}

            {filteredInfluencers.length === 0 &&
              <div className="text-center py-16">
                <Icon name="MagnifyingGlassIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                  Aucun influenceur trouvé
                </h3>
                <p className="text-text-secondary">
                  Essayez d'ajuster vos filtres pour voir plus de résultats
                </p>
              </div>
            }
          </div>
        </div>
      </div>

      <ComparisonPanel
        influencers={comparisonInfluencers}
        onRemove={handleRemoveFromComparison}
        onClear={handleClearComparison}
      />
    </div>
  );
};

export default DiscoveryInteractive;