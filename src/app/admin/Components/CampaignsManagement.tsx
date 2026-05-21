'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import Link from 'next/link';
import { adminService } from '@/services/adminService';

interface Influencer {
    id: string;
    name: string;
    avatar: string;
}

interface Campaign {
    id: string;
    title: string;
    companyName: string;
    company_name?: string; // Alias from backend
    companyId: string;
    company_id?: number; // From backend
    status: 'active' | 'completed' | 'draft' | 'cancelled' | 'open' | 'ongoing';
    influencersCount: number;
    budget: string;
    budgetAmount: number; // Helper for sorting
    startDate: string;
    start_date?: string; // From backend
    image: string;
    category: string;
    influencers: Influencer[];
}

export default function CampaignsManagement() {
    const router = useRouter();
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    const [sortOption, setSortOption] = useState<'date' | 'budget' | 'name'>('date');
    const [searchQuery, setSearchQuery] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Charger les campagnes au montage du composant
    useEffect(() => {
        const loadCampaigns = async () => {
            try {
                setLoading(true);
                const data = await adminService.getAllCampaigns();
                
                // Transformer les données du backend pour correspondre au format attendu
                const transformedCampaigns: Campaign[] = data.map((campaign: any) => {
                    // Normaliser le statut
                    let normalizedStatus: Campaign['status'] = 'draft';
                    if (campaign.status === 'open' || campaign.status === 'active') {
                        normalizedStatus = 'active';
                    } else if (campaign.status === 'ongoing') {
                        normalizedStatus = 'active';
                    } else if (campaign.status === 'completed') {
                        normalizedStatus = 'completed';
                    } else if (campaign.status === 'cancelled') {
                        normalizedStatus = 'cancelled';
                    } else if (campaign.status === 'draft') {
                        normalizedStatus = 'draft';
                    }

                    // Parser le budget
                    let budgetAmount = 0;
                    let budgetString = '0 FCFA';
                    if (campaign.budget) {
                        budgetAmount = parseFloat(campaign.budget);
                        if (budgetAmount >= 1000000) {
                            budgetString = `${(budgetAmount / 1000000).toFixed(1)}M FCFA`;
                        } else if (budgetAmount >= 1000) {
                            budgetString = `${(budgetAmount / 1000).toFixed(0)}K FCFA`;
                        } else {
                            budgetString = `${budgetAmount} FCFA`;
                        }
                    }

                    // Parser campaign_data pour obtenir l'image de bannière
                    let image = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800'; // Image par défaut
                    let parsedData = null;
                    if (campaign.campaign_data) {
                        try {
                            parsedData = typeof campaign.campaign_data === 'string' 
                                ? JSON.parse(campaign.campaign_data) 
                                : campaign.campaign_data;
                            
                            // Priorité : bannerImage > coverImage > image > brandAssets
                            if (parsedData?.bannerImage) {
                                image = parsedData.bannerImage;
                            } else if (parsedData?.coverImage) {
                                image = parsedData.coverImage;
                            } else if (parsedData?.image) {
                                image = parsedData.image;
                            } else if (parsedData?.brandAssets?.images?.[0]) {
                                image = parsedData.brandAssets.images[0];
                            }
                        } catch (e) {
                            console.error('Erreur lors du parsing de campaign_data:', e);
                        }
                    }

                    return {
                        id: campaign.id?.toString() || '',
                        title: campaign.title || 'Sans titre',
                        companyName: campaign.company_name || 'Entreprise inconnue',
                        companyId: campaign.company_id?.toString() || '',
                        status: normalizedStatus,
                        influencersCount: campaign.applications_count || 0,
                        budget: budgetString,
                        budgetAmount: budgetAmount,
                        startDate: campaign.start_date || campaign.created_at || new Date().toISOString(),
                        image: image,
                        category: campaign.category || 'Général',
                        influencers: [] // Les avatars des influenceurs seront chargés plus tard si nécessaire
                    };
                });

                setCampaigns(transformedCampaigns);
                setError(null);
            } catch (err) {
                console.error('Erreur lors du chargement des campagnes:', err);
                setError('Impossible de charger les campagnes. Veuillez réessayer.');
            } finally {
                setLoading(false);
            }
        };

        loadCampaigns();
    }, []);

    const filteredCampaigns = campaigns
        .filter(campaign => {
            const matchesFilter = filter === 'all' || campaign.status === filter;
            const matchesSearch = campaign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                campaign.companyName.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesFilter && matchesSearch;
        })
        .sort((a, b) => {
            if (sortOption === 'date') return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
            if (sortOption === 'budget') return b.budgetAmount - a.budgetAmount;
            if (sortOption === 'name') return a.title.localeCompare(b.title);
            return 0;
        });

    const getStatusBadge = (status: Campaign['status']) => {
        switch (status) {
            case 'open':
                return <span className="px-3 py-1 bg-success text-white rounded-full text-xs font-bold shadow-sm">Ouvert</span>;
            case 'active':
                return <span className="px-3 py-1 bg-success text-white rounded-full text-xs font-bold shadow-sm">En cours</span>;
            case 'completed':
                return <span className="px-3 py-1 bg-brand-primary text-white rounded-full text-xs font-bold shadow-sm">Terminée</span>;
            case 'draft':
                return <span className="px-3 py-1 bg-muted text-text-secondary border border-border rounded-full text-xs font-bold">Brouillon</span>;
            case 'cancelled':
                return <span className="px-3 py-1 bg-error text-white rounded-full text-xs font-bold shadow-sm">Annulée</span>;
        }
    };

    const handleDelete = (campaign: Campaign) => {
        setSelectedCampaign(campaign);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        alert(`Campagne "${selectedCampaign?.title}" supprimée.`);
        setShowDeleteModal(false);
        setSelectedCampaign(null);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                    Gestion des Campagnes
                </h1>
                <p className="text-text-secondary">
                    Superviser toutes les campagnes et les collaborations en cours
                </p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-error/10 border border-error/20 rounded-xl p-4 flex items-center gap-3">
                    <Icon name="ExclamationTriangleIcon" size={24} className="text-error flex-shrink-0" />
                    <div className="flex-1">
                        <h3 className="font-bold text-error mb-1">Erreur de chargement</h3>
                        <p className="text-sm text-text-secondary">{error}</p>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-error text-white rounded-lg font-medium hover:shadow-md transition-all"
                    >
                        Réessayer
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="bg-card rounded-xl shadow-warm-md p-12 text-center">
                    <div className="animate-spin mx-auto mb-4 w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full"></div>
                    <p className="text-text-secondary font-medium">Chargement des campagnes...</p>
                </div>
            )}

            {/* Filters & Actions */}
            {!loading && !error && (
                <div className="bg-card rounded-xl shadow-warm-md p-6">
                <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
                    {/* Search */}
                    <div className="relative w-full lg:w-1/3">
                        <Icon name="MagnifyingGlassIcon" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher..."
                            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent h-[48px]"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto justify-end">
                        {/* Status Filter */}
                        <div className="flex items-center gap-2 bg-muted p-1 rounded-lg h-[48px]">
                            {['all', 'active', 'completed'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilter(status as any)}
                                    className={`px-4 py-2 rounded-md font-medium text-sm transition-all h-full ${filter === status
                                            ? 'bg-white shadow-sm text-text-primary'
                                            : 'text-text-secondary hover:text-text-primary'
                                        }`}
                                >
                                    {status === 'all' ? 'Toutes' : status === 'active' ? 'En cours' : 'Terminées'}
                                </button>
                            ))}
                        </div>

                        {/* Sort Dropdown */}
                        <select
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value as any)}
                            className="px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent h-[48px]"
                        >
                            <option value="date">📅 Date (Récent)</option>
                            <option value="budget">💰 Budget (Élevé)</option>
                            <option value="name">Aa Nom (A-Z)</option>
                        </select>
                    </div>
                </div>
            </div>
            )}

            {/* Campaigns Grid (Rich Cards) */}
            {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCampaigns.map((campaign) => (
                    <div key={campaign.id} className="bg-card rounded-xl shadow-warm-md hover:shadow-warm-lg transition-all duration-300 overflow-hidden group flex flex-col">
                        {/* Image & Badges */}
                        <div className="relative h-48 overflow-hidden flex-shrink-0">
                            <AppImage
                                src={campaign.image}
                                alt={campaign.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

                            <div className="absolute top-3 left-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm text-text-primary rounded-lg text-xs font-bold shadow-sm">
                                {campaign.category}
                            </div>

                            <div className="absolute top-3 right-3">
                                {getStatusBadge(campaign.status)}
                            </div>

                            {/* Admin Overlay Actions (Visible on Hover mostly, or always for ease) */}
                            <div className="absolute bottom-3 right-3 flex gap-2">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(campaign); }}
                                    className="p-2 bg-white/90 text-error rounded-full hover:bg-white transition-colors shadow-sm"
                                    title="Supprimer"
                                >
                                    <Icon name="TrashIcon" size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                            {/* Company */}
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1 bg-brand-primary/10 rounded-md">
                                    <Icon name="BuildingOfficeIcon" size={14} className="text-brand-primary" />
                                </div>
                                <Link href={`/company/${campaign.companyId}`} className="text-sm font-medium text-text-secondary hover:text-brand-accent transition-colors">
                                    {campaign.companyName}
                                </Link>
                            </div>

                            {/* Title */}
                            <h3 className="font-headline font-bold text-text-primary text-lg mb-4 line-clamp-2 flex-1">
                                {campaign.title}
                            </h3>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-4 py-3 border-y border-border/50">
                                <div>
                                    <p className="text-xs text-text-tertiary mb-1">Budget</p>
                                    <p className="text-base font-bold text-brand-primary">{campaign.budget}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-text-tertiary mb-1">Participants</p>
                                    <div className="flex items-center justify-end gap-1">
                                        <Icon name="UserGroupIcon" size={16} className="text-text-secondary" />
                                        <span className="font-bold text-text-primary">{campaign.influencersCount}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer / Actions */}
                            <div className="mt-auto">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex -space-x-2 overflow-hidden">
                                        {campaign.influencers.slice(0, 3).map((inf) => (
                                            <div key={inf.id} className="w-8 h-8 rounded-full border-2 border-white relative">
                                                <AppImage src={inf.avatar} alt={inf.name} className="w-full h-full object-cover rounded-full" />
                                            </div>
                                        ))}
                                        {campaign.influencersCount > 3 && (
                                            <div className="w-8 h-8 rounded-full border-2 border-white bg-muted flex items-center justify-center text-[10px] font-bold text-text-secondary">
                                                +{campaign.influencersCount - 3}
                                            </div>
                                        )}
                                    </div>

                                    <Link
                                        href={`/admin/campaigns/${campaign.id}`}
                                        className="flex-1 px-4 py-2.5 bg-brand-accent text-white rounded-lg font-bold text-sm text-center hover:shadow-brand-md transition-all flex items-center justify-center gap-2"
                                    >
                                        <span>Détails</span>
                                        <Icon name="ArrowRightIcon" size={16} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            )}

            {!loading && !error && filteredCampaigns.length === 0 && (
                <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
                    <Icon name="DocumentMagnifyingGlassIcon" size={48} className="mx-auto text-text-tertiary mb-4" />
                    <h3 className="text-lg font-bold text-text-primary mb-2">Aucune campagne trouvée</h3>
                    <p className="text-text-secondary">Essayez de modifier vos filtres ou votre recherche.</p>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedCampaign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">
                                Supprimer la campagne ?
                            </h3>
                            <button onClick={() => setShowDeleteModal(false)} className="p-2 hover:bg-muted rounded-lg">
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <p className="text-text-secondary mb-6">
                            Cette action est irréversible. La campagne <span className="font-bold text-text-primary">"{selectedCampaign.title}"</span> sera supprimée définitivement ainsi que toutes les données associées.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 px-4 py-2 bg-error text-white rounded-lg font-bold hover:shadow-md transition-all"
                            >
                                Confirmer la suppression
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}