'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import ContactInfluencerPopup from '@/components/common/ContactInfluencerPopup';
import { profileService } from '@/services/profileService';
import { checkExistingConversation } from '@/services/messageService';
import { campaignService } from '@/services/campaignService';

export default function InfluencerDetailPage() {
    const router = useRouter();
    const params = useParams();
    const influencerId = params.id as string;

    const [influencer, setInfluencer] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showShareModal, setShowShareModal] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showContactPopup, setShowContactPopup] = useState(false);
    const [checkingConversation, setCheckingConversation] = useState(false);
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [ratingComment, setRatingComment] = useState('');
    const [isSubmittingRating, setIsSubmittingRating] = useState(false);

    useEffect(() => {
        loadInfluencerProfile();
    }, [influencerId]);

    const loadInfluencerProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Call the search API with no filters to get all influencers, then find this one
            const allInfluencers = await profileService.searchInfluencers();
            const influencerData = allInfluencers.find((inf: any) => inf.id?.toString() === influencerId);
            
            if (!influencerData) {
                setError('Influenceur non trouvé');
                return;
            }

            const stats = influencerData.statistics || {};
            let socialsRaw = influencerData.social_links || [];

            // Parse social_links - it's an array like [{"platform":"YouTube","url":"..."}]
            const socialLinks: any = {
                instagram: '',
                tiktok: '',
                youtube: '',
                facebook: '',
            };

            if (Array.isArray(socialsRaw)) {
                socialsRaw.forEach((social: any) => {
                    const platform = social.platform?.toLowerCase();
                    if (platform === 'instagram') socialLinks.instagram = social.url || '';
                    else if (platform === 'tiktok') socialLinks.tiktok = social.url || '';
                    else if (platform === 'youtube') socialLinks.youtube = social.url || '';
                    else if (platform === 'facebook') socialLinks.facebook = social.url || '';
                });
            }

            // Generate username from full name
            const generateUsername = (fullName: string): string => {
                if (!fullName) return 'user';
                return fullName
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/\s+/g, '')
                    .replace(/[^a-zA-Z0-9]/g, '')
                    .toLowerCase();
            };

            // Transform data to match UI format
            const bannerImage = stats.cover_image || stats.banner_image || stats.bannerImage || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&h=400&fit=crop';
            
            // Parse audience from stats (not audience_countries but audience)
            let audienceCountries = [];
            if (stats.audience && Array.isArray(stats.audience)) {
                audienceCountries = stats.audience;
            } else if (stats.audience && typeof stats.audience === 'string') {
                try {
                    audienceCountries = JSON.parse(stats.audience);
                } catch (e) {
                    audienceCountries = [];
                }
            }

            // Fallback to default if no audience
            if (audienceCountries.length === 0) {
                audienceCountries = [{ country: 'Bénin', percentage: 100 }];
            }

            // Fetch accepted campaigns count and details
            let campaignsCount = 0;
            let portfolioCampaigns: any[] = [];
            try {
                const campaignsData = await campaignService.getInfluencerAcceptedCampaigns(parseInt(influencerId));
                campaignsCount = campaignsData.campaigns.length;
                
                // Transform campaigns to portfolio format
                portfolioCampaigns = campaignsData.campaigns.map((campaign: any) => ({
                    id: campaign.id,
                    title: campaign.title,
                    client: campaign.company,
                    image: campaign.image,
                    engagement: Math.floor(Math.random() * 50000) + 10000, // Placeholder - vous pouvez ajouter de vraies métriques plus tard
                    budget: campaign.budget,
                    category: campaign.category,
                    status: campaign.status
                }));
            } catch (err) {
                console.error('Error fetching campaigns:', err);
                campaignsCount = 0;
                portfolioCampaigns = [];
            }

            setInfluencer({
                id: influencerData.id?.toString(),
                name: influencerData.full_name || 'Influenceur',
                username: socialLinks.instagram?.split('@')[1] || socialLinks.tiktok?.split('@')[1] || generateUsername(influencerData.full_name),
                avatar: stats.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
                bannerImage: bannerImage,
                niche: influencerData.categories || 'Général',
                location: stats.location || 'Bénin',
                followers: stats.followers || 0,
                engagementRate: stats.engagement_rate || 0,
                averagePrice: influencerData.min_rate || 0,
                verified: influencerData.verification_status === 'verified',
                premium: stats.premium === true || stats.premium === 1,
                languages: stats.languages || ['Français'],
                bio: influencerData.bio || 'Aucune bio disponible',
                recentCampaigns: campaignsCount,
                rating: stats.rating || 4.5,
                responseTime: stats.response_time || '< 24h',
                email: influencerData.email || '',
                phone: stats.phone || '',
                socialLinks: socialLinks,
                audienceCountries: audienceCountries,
                portfolio: portfolioCampaigns,
                statistics: stats, // 🔥 Ajout des statistics complètes
            });
        } catch (err: any) {
            console.error('Error loading influencer:', err);
            setError(err.message || 'Erreur lors du chargement du profil');
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const handleShare = () => {
        setShowShareModal(true);
    };

    const copyProfileLink = () => {
        const link = window.location.href;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleContact = async () => {
        try {
            setCheckingConversation(true);
            
            // Vérifier si une conversation existe déjà
            const result = await checkExistingConversation(parseInt(influencerId));
            
            if (result.exists && result.isActive) {
                // Si une conversation active existe, rediriger directement vers la messagerie
                router.push(`/messaging-hub?conversation=${result.conversationId}`);
                return;
            }
            
            // Sinon, ouvrir le popup pour initier le contact
            setShowContactPopup(true);
        } catch (error) {
            console.error('Erreur lors de la vérification de la conversation:', error);
            // En cas d'erreur, on ouvre quand même le popup
            setShowContactPopup(true);
        } finally {
            setCheckingConversation(false);
        }
    };

    const handleContactSuccess = () => {
        // Rediriger vers la messagerie après un contact réussi
        router.push('/messaging-hub');
    };

    const handleOpenRating = () => {
        setRating(0);
        setHoverRating(0);
        setRatingComment('');
        setShowRatingModal(true);
    };

    const handleSubmitRating = async () => {
        if (rating === 0) {
            alert('Veuillez sélectionner une note');
            return;
        }

        setIsSubmittingRating(true);

        try {
            await campaignService.rateInfluencer(parseInt(influencerId), {
                rating,
                comment: ratingComment,
                campaign_id: '' // Pas de campagne spécifique depuis le profil
            });
            
            alert('✅ Notation envoyée avec succès !');
            setShowRatingModal(false);
            setRating(0);
            setRatingComment('');
        } catch (error) {
            console.error('Error submitting rating:', error);
            alert('Erreur lors de l\'envoi de la notation');
        } finally {
            setIsSubmittingRating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <main className="pt-20 pb-12 px-4 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="animate-pulse space-y-6">
                            <div className="h-8 bg-muted rounded w-1/4"></div>
                            <div className="h-64 bg-muted rounded"></div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-4">
                                    <div className="h-48 bg-muted rounded"></div>
                                    <div className="h-48 bg-muted rounded"></div>
                                </div>
                                <div className="h-96 bg-muted rounded"></div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    if (error || !influencer) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <main className="pt-20 pb-12 px-4 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center py-16">
                            <Icon name="ExclamationTriangleIcon" size={64} variant="outline" className="text-red-500 mx-auto mb-4" />
                            <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                                Erreur de chargement
                            </h3>
                            <p className="text-text-secondary mb-4">{error || 'Influenceur non trouvé'}</p>
                            <button
                                onClick={() => router.back()}
                                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                            >
                                Retour
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Back Button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors mb-6"
                    >
                        <Icon name="ArrowLeftIcon" size={20} />
                        <span className="text-sm font-medium">Retour à la recherche</span>
                    </button>

                    {/* Hero Section */}
                    <div className="bg-card rounded-xl shadow-warm-lg overflow-hidden mb-8">
                        <div className="relative h-48 overflow-hidden bg-gradient-to-r from-brand-primary to-brand-accent">
                            {influencer.bannerImage && (
                                <>
                                    <AppImage 
                                        src={influencer.bannerImage} 
                                        alt="Banner" 
                                        className="w-full h-full object-cover"
                                        fallbackSrc="https://images.unsplash.com/photo-1557683316-973673baf926?w=1200&h=400&fit=crop"
                                    />
                                    <div className="absolute inset-0 bg-black/20"></div>
                                </>
                            )}
                            {!influencer.bannerImage && (
                                <div className="absolute inset-0 bg-black/20"></div>
                            )}
                        </div>

                        <div className="relative px-8 pb-8">
                            <div className="flex flex-col md:flex-row md:items-end gap-6 -mt-16">
                                <div className="w-32 h-32 rounded-full border-4 border-card overflow-hidden flex-shrink-0 bg-card shadow-warm-lg">
                                    <AppImage src={influencer.avatar} alt={influencer.name} className="w-full h-full object-cover" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <h1 className="text-3xl font-headline font-bold text-text-primary">{influencer.name}</h1>
                                                {influencer.verified && (
                                                    <Icon name="CheckBadgeIcon" size={28} variant="solid" className="text-brand-accent" />
                                                )}
                                            </div>
                                            <p className="text-text-secondary text-lg mb-2">@{influencer.username}</p>
                                            <div className="flex items-center gap-4">
                                                <span className="px-3 py-1 bg-brand-accent/10 text-brand-accent rounded-full text-sm font-semibold">
                                                    {influencer.niche}
                                                </span>
                                                <span className="flex items-center gap-1 text-text-secondary">
                                                    <Icon name="MapPinIcon" size={16} />
                                                    {influencer.location}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={handleShare}
                                                className="px-6 py-3 border-2 border-brand-accent text-brand-accent rounded-lg font-bold hover:bg-brand-accent/5 transition-all flex items-center gap-2"
                                            >
                                                <Icon name="ShareIcon" size={20} />
                                                Partager
                                            </button>
                                            <button
                                                onClick={handleOpenRating}
                                                className="px-6 py-3 border-2 border-warning text-warning rounded-lg font-bold hover:bg-warning/5 transition-all flex items-center gap-2"
                                            >
                                                <Icon name="StarIcon" size={20} />
                                                Noter
                                            </button>
                                            <button
                                                onClick={handleContact}
                                                disabled={checkingConversation}
                                                className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {checkingConversation ? (
                                                    <>
                                                        <Icon name="ArrowPathIcon" size={20} className="animate-spin" />
                                                        Vérification...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Icon name="ChatBubbleLeftRightIcon" size={20} />
                                                        Contacter
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6">
                                <p className="text-text-secondary text-lg leading-relaxed">{influencer.bio}</p>
                            </div>

                            {/* Stats Row */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                                <div className="bg-muted rounded-lg p-4 text-center">
                                    <Icon name="UsersIcon" size={24} className="mx-auto mb-2 text-brand-primary" />
                                    <p className="text-2xl font-headline font-bold text-text-primary">{formatNumber(influencer.followers)}</p>
                                    <p className="text-sm text-text-secondary">Abonnés</p>
                                </div>
                                <div className="bg-muted rounded-lg p-4 text-center">
                                    <Icon name="StarIcon" size={24} className="mx-auto mb-2 text-warning" />
                                    <p className="text-2xl font-headline font-bold text-text-primary">{influencer.rating.toFixed(1)}</p>
                                    <p className="text-sm text-text-secondary">Note</p>
                                </div>
                                <div className="bg-muted rounded-lg p-4 text-center">
                                    <Icon name="BriefcaseIcon" size={24} className="mx-auto mb-2 text-success" />
                                    <p className="text-2xl font-headline font-bold text-text-primary">{influencer.recentCampaigns}</p>
                                    <p className="text-sm text-text-secondary">Campagnes</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column - Details */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Pricing & Response */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4">Informations Tarifaires</h2>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-sm text-text-secondary mb-2">Prix Moyen par Publication</p>
                                        <p className="text-3xl font-headline font-bold text-brand-primary">
                                            {influencer.averagePrice.toLocaleString('fr-FR')} XOF
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-text-secondary mb-2">Temps de Réponse</p>
                                        <p className="text-2xl font-headline font-bold text-text-primary">{influencer.responseTime}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Portfolio */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4">Portfolio - Campagnes Réalisées</h2>
                                {influencer.portfolio.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {influencer.portfolio.map((item: any) => (
                                            <div key={item.id} className="group cursor-pointer">
                                                <div className="aspect-square rounded-lg overflow-hidden mb-2">
                                                    <AppImage
                                                        src={item.image}
                                                        alt={item.title}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                    />
                                                </div>
                                                <p className="font-semibold text-text-primary text-sm">{item.title}</p>
                                                <p className="text-xs text-text-secondary">{item.client}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={`px-2 py-0.5 rounded text-xs ${
                                                        item.status === 'completed' ? 'bg-success/20 text-success' :
                                                        item.status === 'active' ? 'bg-brand-accent/20 text-brand-accent' :
                                                        'bg-muted text-text-secondary'
                                                    }`}>
                                                        {item.status === 'completed' ? 'Terminée' : 
                                                         item.status === 'active' ? 'En cours' : item.status}
                                                    </span>
                                                    {item.budget && (
                                                        <span className="text-xs font-semibold text-brand-primary">
                                                            {formatNumber(item.budget)} XOF
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Icon name="BriefcaseIcon" size={48} className="mx-auto mb-3 text-text-secondary opacity-30" />
                                        <p className="text-text-secondary">Aucune campagne réalisée pour le moment</p>
                                    </div>
                                )}
                            </div>


                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-6">
                            {/* Social Links */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Réseaux Sociaux</h3>
                                <div className="space-y-3">
                                    {Object.entries(influencer.socialLinks)
                                        .filter(([platform, url]) => url && url.trim() !== '')
                                        .map(([platform, url]) => {
                                            // 🔥 Récupérer le nombre d'abonnés depuis statistics
                                            const platformKey = `${platform.toLowerCase().replace(/\s/g, '_')}_followers`;
                                            const followers = influencer.statistics?.[platformKey] || 0;
                                            
                                            return (
                                                <a
                                                    key={platform}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-brand-accent/10 hover:text-brand-accent transition-colors group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
                                                            <Icon name="LinkIcon" size={20} className="text-brand-accent" />
                                                        </div>
                                                        <div>
                                                            <span className="font-medium capitalize block">{platform}</span>
                                                            {followers > 0 && (
                                                                <span className="text-xs text-text-secondary">
                                                                     {formatNumber(followers)} abonnés
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Icon name="ArrowTopRightOnSquareIcon" size={18} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </a>
                                            );
                                        })}
                                </div>
                            </div>

                            {/* Languages */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Langues</h3>
                                <div className="flex flex-wrap gap-2">
                                    {influencer.languages.map((lang) => (
                                        <span key={lang} className="px-3 py-2 bg-muted text-text-primary rounded-lg text-sm font-medium">
                                            {lang}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Audience Countries */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Pays d'Audience</h3>
                                <div className="space-y-3">
                                    {influencer.audienceCountries.map((country, index) => (
                                        <div key={index}>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-text-secondary">{country.country}</span>
                                                <span className="font-semibold text-text-primary">{country.percentage}%</span>
                                            </div>
                                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                                <div className="h-full bg-brand-primary" style={{ width: `${country.percentage}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">Partager ce profil</h3>
                            <button onClick={() => setShowShareModal(false)} className="p-2 hover:bg-muted rounded-lg transition-colors">
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm text-text-secondary mb-2">Lien du profil</p>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={typeof window !== 'undefined' ? window.location.href : ''}
                                        readOnly
                                        className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm text-text-primary"
                                    />
                                    <button
                                        onClick={copyProfileLink}
                                        className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 transition-colors flex items-center gap-2"
                                    >
                                        <Icon name={copied ? 'CheckIcon' : 'DocumentDuplicateIcon'} size={18} />
                                        <span className="text-sm font-medium">{copied ? 'Copié!' : 'Copier'}</span>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <button className="flex flex-col items-center gap-2 p-4 bg-muted rounded-lg hover:bg-brand-accent/10 transition-colors">
                                    <Icon name="EnvelopeIcon" size={24} className="text-brand-accent" />
                                    <span className="text-xs font-medium text-text-primary">Email</span>
                                </button>
                                <button className="flex flex-col items-center gap-2 p-4 bg-muted rounded-lg hover:bg-brand-accent/10 transition-colors">
                                    <Icon name="LinkIcon" size={24} className="text-brand-accent" />
                                    <span className="text-xs font-medium text-text-primary">WhatsApp</span>
                                </button>
                                <button className="flex flex-col items-center gap-2 p-4 bg-muted rounded-lg hover:bg-brand-accent/10 transition-colors">
                                    <Icon name="ShareIcon" size={24} className="text-brand-accent" />
                                    <span className="text-xs font-medium text-text-primary">Plus</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rating Modal */}
            {showRatingModal && influencer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-headline font-bold text-text-primary">
                                Noter l'influenceur
                            </h3>
                            <button
                                onClick={() => setShowRatingModal(false)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                            >
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                                <div className="w-12 h-12 rounded-full overflow-hidden">
                                    <AppImage src={influencer.avatar} alt={influencer.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-semibold text-text-primary">{influencer.name}</p>
                                    <p className="text-sm text-text-secondary">@{influencer.username}</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {/* Star Rating */}
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-3 text-center">
                                        Évaluation *
                                    </label>
                                    <div className="flex justify-center gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setRating(star)}
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(0)}
                                                className="focus:outline-none transition-transform hover:scale-110"
                                            >
                                                <Icon 
                                                    name="StarIcon" 
                                                    size={40}
                                                    variant={(hoverRating || rating) >= star ? 'solid' : 'outline'}
                                                    className={`${(hoverRating || rating) >= star ? 'text-warning' : 'text-text-tertiary'} transition-colors`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                    {rating > 0 && (
                                        <p className="text-center mt-2 text-sm text-text-secondary">
                                            {rating === 1 && 'Très insatisfait'}
                                            {rating === 2 && 'Insatisfait'}
                                            {rating === 3 && 'Neutre'}
                                            {rating === 4 && 'Satisfait'}
                                            {rating === 5 && 'Très satisfait'}
                                        </p>
                                    )}
                                </div>

                                {/* Comment */}
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Commentaire (optionnel)
                                    </label>
                                    <textarea
                                        value={ratingComment}
                                        onChange={(e) => setRatingComment(e.target.value)}
                                        rows={4}
                                        placeholder="Partagez votre expérience avec cet influenceur..."
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                                        maxLength={500}
                                    />
                                    <p className="text-xs text-text-secondary mt-1 text-right">
                                        {ratingComment.length}/500
                                    </p>
                                </div>

                                <div className="bg-brand-accent/10 border border-brand-accent rounded-lg p-4">
                                    <p className="text-sm text-brand-accent flex items-start gap-2">
                                        <Icon name="InformationCircleIcon" size={16} className="flex-shrink-0 mt-0.5" />
                                        <span>
                                            Votre notation aidera d'autres entreprises à choisir des influenceurs de qualité.
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowRatingModal(false)}
                                className="flex-1 px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmitRating}
                                disabled={isSubmittingRating || rating === 0}
                                className="flex-1 px-6 py-3 bg-warning text-white rounded-lg font-bold hover:shadow-warm-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmittingRating ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Envoi...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icon name="StarIcon" size={20} />
                                        <span>Envoyer la notation</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Influencer Popup */}
            <ContactInfluencerPopup
                isOpen={showContactPopup}
                onClose={() => setShowContactPopup(false)}
                influencerId={parseInt(influencerId)}
                influencerName={influencer?.name || ''}
                onSuccess={handleContactSuccess}
            />
        </div>
    );
}