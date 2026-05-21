'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { campaignService } from '@/services/campaignService';

interface Campaign {
    id: string;
    title: string;
    category: string;
    status: 'active' | 'draft' | 'completed' | 'closed';
    budget: number;
    startDate: string;
    endDate: string;
    image: string;
    applications: number;
    accepted: number;
}

export default function MyCampaignsList() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUserCampaigns = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch user's campaigns from database
                const userCampaigns = await campaignService.getMyCampaigns();
                
                console.log('📥 Campagnes utilisateur:', userCampaigns);

                // Get category from template name
                const categoryMap: { [key: string]: string } = {
                    'product-launch': 'Lancement de Produit',
                    'brand-awareness': 'Notoriété de Marque',
                    'event-promotion': 'Événement',
                };

                // Transform database campaigns and fetch statistics
                const transformedCampaigns: Campaign[] = await Promise.all(
                    userCampaigns.map(async (campaign: any) => {
                        // Parse campaign_data if it exists
                        let campaignData = null;
                        try {
                            campaignData = campaign.campaign_data ? JSON.parse(campaign.campaign_data) : null;
                        } catch (e) {
                            console.error('Error parsing campaign_data:', e);
                        }

                        // Calculate status based on dates
                        let displayStatus: 'active' | 'draft' | 'completed' | 'open' |'closed' = 'active';
                        
                        // Si le statut est explicitement cancelled dans la BD
                        if (campaign.status === 'cancelled' || campaign.status === 'canceled') {
                            displayStatus = 'closed';
                        }
                        // Si c'est un brouillon
                        else if (campaign.status === 'draft' || campaign.status === 'pending') {
                            displayStatus = 'draft';
                        }
                        // Sinon, calculer selon les dates
                        else if (campaign.start_date && campaign.end_date) {
                            const now = new Date();
                            const startDate = new Date(campaign.start_date);
                            const endDate = new Date(campaign.end_date);

                            if (now < startDate) {
                                // Avant la date de début -> Brouillon/En attente
                                displayStatus = 'open';
                            } else if (now >= startDate && now <= endDate) {
                                // Entre début et fin -> Actif
                                displayStatus = 'active';
                            } else if (now > endDate) {
                                // Après la date de fin -> Terminé
                                displayStatus = 'completed';
                            }
                        }

                        // Fetch applications statistics
                        let applicationsCount = 0;
                        let acceptedCount = 0;

                        try {
                            const applications = await campaignService.getCampaignApplications(campaign.id.toString());
                            if (Array.isArray(applications)) {
                                applicationsCount = applications.length;
                                acceptedCount = applications.filter((app: any) => app.status === 'accepted').length;
                            }
                        } catch (error) {
                            console.error(`Erreur chargement candidatures campagne ${campaign.id}:`, error);
                            // Fallback: try to get from campaign_data
                            if (campaignData?.applications && Array.isArray(campaignData.applications)) {
                                applicationsCount = campaignData.applications.length;
                                acceptedCount = campaignData.applications.filter((app: any) => app.status === 'accepted').length;
                            }
                        }

                        return {
                            id: campaign.id.toString(),
                            title: campaign.title,
                            category: categoryMap[campaign.template_id] || campaign.template_id || 'Campagne',
                            status: displayStatus,
                            budget: campaign.budget || 0,
                            startDate: campaign.start_date || new Date().toISOString(),
                            endDate: campaign.end_date || new Date().toISOString(),
                            image: campaignData?.bannerImage || campaignData?.image || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800',
                            applications: applicationsCount,
                            accepted: acceptedCount,
                        };
                    })
                );

                setCampaigns(transformedCampaigns);
            } catch (error: any) {
                console.error('❌ Erreur chargement campagnes:', error);
                setError(error.message || 'Impossible de charger les campagnes');
            } finally {
                setLoading(false);
            }
        };

        fetchUserCampaigns();
    }, []);

    const getStatusColor = (status: Campaign['status']) => {
        switch (status) {
            case 'active': return 'bg-success text-white';
            case 'draft': return 'bg-muted text-text-secondary';
            case 'completed': return 'bg-brand-primary text-white';
            case 'closed': return 'bg-error text-white';
        }
    };

    const getStatusLabel = (status: Campaign['status']) => {
        switch (status) {
            case 'active': return 'Active';
            case 'draft': return 'Brouillon';
            case 'completed': return 'Terminée';
            case 'closed': return 'Fermée';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-headline font-bold text-text-primary">Mes Campagnes</h2>
                    <p className="text-text-secondary">Gérez vos campagnes et suivez leurs performances</p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-brand-accent text-white' : 'bg-muted hover:bg-brand-accent/10'
                            }`}
                    >
                        <Icon name="Squares2X2Icon" size={20} variant={viewMode === 'grid' ? 'solid' : 'outline'} />
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-brand-accent text-white' : 'bg-muted hover:bg-brand-accent/10'
                            }`}
                    >
                        <Icon name="ListBulletIcon" size={20} variant={viewMode === 'list' ? 'solid' : 'outline'} />
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-16 bg-card rounded-xl">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-accent mx-auto mb-4"></div>
                        <p className="text-text-secondary font-body">Chargement de vos campagnes...</p>
                    </div>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="flex items-center justify-center py-16 bg-card rounded-xl">
                    <div className="text-center">
                        <Icon name="ExclamationTriangleIcon" size={64} variant="outline" className="text-error mx-auto mb-4" />
                        <h3 className="text-xl font-headline font-bold text-text-primary mb-2">Erreur de chargement</h3>
                        <p className="text-text-secondary mb-6">{error}</p>
                        <button 
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                        >
                            Réessayer
                        </button>
                    </div>
                </div>
            )}

            {/* Campaigns Grid/List */}
            {!loading && !error && campaigns.length > 0 && (
                <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
                    }`}>
                {campaigns.map((campaign) => (
                    <div
                        key={campaign.id}
                        className="bg-card rounded-xl shadow-warm-md hover:shadow-warm-lg transition-all duration-300 overflow-hidden group"
                    >
                        {/* Campaign Image */}
                        <div className="relative h-40 overflow-hidden">
                            <AppImage
                                src={campaign.image}
                                alt={campaign.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                            {/* Status Badge */}
                            <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(campaign.status)}`}>
                                {getStatusLabel(campaign.status)}
                            </div>

                            {/* Category Badge */}
                            <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-text-primary rounded-full text-xs font-semibold">
                                {campaign.category}
                            </div>
                        </div>

                        {/* Campaign Content */}
                        <div className="p-5">
                            <h3 className="font-headline font-bold text-text-primary text-lg mb-3 line-clamp-2">
                                {campaign.title}
                            </h3>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-border">
                                <div className="text-center">
                                    <p className="text-2xl font-headline font-bold text-brand-primary">{campaign.applications}</p>
                                    <p className="text-xs text-text-secondary">Candidatures</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-headline font-bold text-success">{campaign.accepted}</p>
                                    <p className="text-xs text-text-secondary">Acceptés</p>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="space-y-2 mb-4 text-sm">
                                <div className="flex items-center gap-2 text-text-secondary">
                                    <Icon name="CurrencyDollarIcon" size={16} className="text-brand-primary" />
                                    <span>{campaign.budget.toLocaleString('fr-FR')} XOF</span>
                                </div>
                                <div className="flex items-center gap-2 text-text-secondary">
                                    <Icon name="CalendarIcon" size={16} className="text-brand-primary" />
                                    <span>{new Date(campaign.startDate).toLocaleDateString('fr-FR')} - {new Date(campaign.endDate).toLocaleDateString('fr-FR')}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <Link
                                    href={`/campaign-creation-studio/${campaign.id}`}
                                    className="flex-1 px-4 py-2 bg-brand-accent text-white rounded-lg font-bold text-center hover:shadow-brand-lg transition-all text-sm"
                                >
                                    Voir détails
                                </Link>
                                
                            </div>
                        </div>
                    </div>
                ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && campaigns.length === 0 && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="MegaphoneIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Aucune campagne
                    </h3>
                    <p className="text-text-secondary mb-6">
                        Commencez par créer votre première campagne pour trouver des influenceurs.
                    </p>
                    <button 
                        onClick={() => {
                            const tabs = document.querySelector('[data-tab="create"]') as HTMLButtonElement;
                            if (tabs) tabs.click();
                        }}
                        className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                    >
                        Créer une campagne
                    </button>
                </div>
            )}
        </div>
    );
}