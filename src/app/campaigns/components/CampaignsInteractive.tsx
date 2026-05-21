'use client';

import { useState, useEffect } from 'react';
import CampaignCard from './CampaignCard';
import Icon from '@/components/ui/AppIcon';
import { campaignService } from '@/services/campaignService';

interface Campaign {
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
}

export default function CampaignsInteractive() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [sortBy, setSortBy] = useState('recent');
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Charger les campagnes depuis la base de données
    useEffect(() => {
        const fetchCampaigns = async () => {
            try {
                setLoading(true);
                const data = await campaignService.getCampaigns();
                console.log('📥 Campagnes chargées:', data);
                
                // Mapper les données de la BD vers le format attendu
                const mappedCampaigns: Campaign[] = data.map((campaign: any) => {
                    // Parser campaign_data pour récupérer la bannière
                    let bannerImage = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800';
                    
                    console.log('📸 Campaign data brut:', campaign.id, campaign.campaign_data);
                    
                    try {
                        if (campaign.campaign_data) {
                            const campaignData = typeof campaign.campaign_data === 'string' 
                                ? JSON.parse(campaign.campaign_data) 
                                : campaign.campaign_data;
                            
                            console.log('📸 Campaign data parsé:', campaignData);
                            
                            if (campaignData.bannerImage) {
                                bannerImage = campaignData.bannerImage;
                                console.log('✅ Bannière trouvée:', bannerImage.substring(0, 50) + '...');
                            } else {
                                console.log('⚠️ Pas de bannerImage dans campaign_data');
                            }
                        } else {
                            console.log('⚠️ Pas de campaign_data pour la campagne', campaign.id);
                        }
                    } catch (e) {
                        console.error('❌ Erreur parsing campaign_data:', e);
                    }

                    return {
                        id: campaign.id.toString(),
                        title: campaign.title,
                        company: campaign.company_name || 'Entreprise',
                        description: campaign.description,
                        category: campaign.category || campaign.objective || 'Général',
                        budget: campaign.budget,
                        deadline: campaign.end_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        image: bannerImage,
                        requiredFollowers: 10000,
                        engagementRate: 5.0,
                        applicants: 0,
                        status: campaign.status as 'open' | 'closing-soon' | 'full',
                    };
                });
                
                setCampaigns(mappedCampaigns);
                setError(null);
            } catch (err: any) {
                console.error('❌ Erreur chargement campagnes:', err);
                setError(err.message || 'Impossible de charger les campagnes');
            } finally {
                setLoading(false);
            }
        };

        fetchCampaigns();
    }, []);

    const categories = ['all', 'Mode', 'Technologie', 'Beauté', 'Gastronomie', 'Sport', 'Business'];

    // Filter campaigns
    const filteredCampaigns = campaigns.filter(campaign => {
        const matchesSearch = campaign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            campaign.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            campaign.description.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || campaign.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Sort campaigns
    const sortedCampaigns = [...filteredCampaigns].sort((a, b) => {
        switch (sortBy) {
            case 'budget-high':
                return b.budget - a.budget;
            case 'budget-low':
                return a.budget - b.budget;
            case 'deadline':
                return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
            default: // recent
                return 0;
        }
    });

    return (
        <div className="space-y-6">
            {/* Loading State */}
            {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-text-secondary">Chargement des campagnes...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-error/10 border border-error/20 rounded-lg p-6 text-center">
                    <Icon name="ExclamationCircleIcon" size={48} className="text-error mx-auto mb-3" />
                    <p className="text-error font-medium mb-2">Erreur de chargement</p>
                    <p className="text-text-secondary text-sm">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-error text-white rounded-lg hover:bg-error/90 transition-colors"
                    >
                        Réessayer
                    </button>
                </div>
            )}

            {/* Content */}
            {!loading && !error && (
                <>
                    {/* Search & Filters */}
                    <div className="bg-card rounded-xl shadow-warm-md p-6">
                {/* Search Bar */}
                <div className="mb-4">
                    <div className="relative">
                        <Icon name="MagnifyingGlassIcon" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher des campagnes..."
                            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                        />
                    </div>
                </div>

                {/* Category Filters & Sort */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${selectedCategory === category
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                                    }`}
                            >
                                {category === 'all' ? 'Toutes' : category}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm text-text-secondary whitespace-nowrap">Trier par:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent bg-background"
                        >
                            <option value="recent">Plus récentes</option>
                            <option value="deadline">Date limite</option>
                            <option value="budget-high">Budget (élevé → bas)</option>
                            <option value="budget-low">Budget (bas → élevé)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary">
                    {sortedCampaigns.length} campagne(s) disponible(s)
                </p>
            </div>

            {/* Campaigns Grid */}
            {sortedCampaigns.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedCampaigns.map((campaign) => (
                        <CampaignCard key={campaign.id} campaign={campaign} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="MagnifyingGlassIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Aucune campagne trouvée
                    </h3>
                    <p className="text-text-secondary">
                        Essayez d'ajuster vos filtres ou revenez plus tard pour découvrir de nouvelles opportunités.
                    </p>
                </div>
            )}
                </>
            )}
        </div>
    );
}