'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { campaignService } from '@/services/campaignService';
import { paymentService } from '@/services/paymentService';
import { authService } from '@/services/authService';
import PaymentPhoneModal from '@/components/payments/PaymentPhoneModal';

export default function CampaignDetailPage() {
    const router = useRouter();
    const params = useParams();
    const campaignId = params.id as string;

    const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'submissions'>('overview');
    const [showComplaintModal, setShowComplaintModal] = useState(false);
    const [selectedInfluencer, setSelectedInfluencer] = useState<any>(null);
    const [complaintReason, setComplaintReason] = useState('');
    const [complaintDetails, setComplaintDetails] = useState('');
    const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);
    const [campaign, setCampaign] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [members, setMembers] = useState<any[]>([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [influencerBudgets, setInfluencerBudgets] = useState<{[key: string]: number}>({});
    const [isSavingBudgets, setIsSavingBudgets] = useState(false);
    const [budgetError, setBudgetError] = useState<string>('');
    const [requiredPosts, setRequiredPosts] = useState<number>(1);
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [selectedInfluencerForRating, setSelectedInfluencerForRating] = useState<any>(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [ratingComment, setRatingComment] = useState('');
    const [isSubmittingRating, setIsSubmittingRating] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [publicationSubmissions, setPublicationSubmissions] = useState<any[]>([]);
    const [reviewingSubmissionId, setReviewingSubmissionId] = useState<string | null>(null);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedSubmissionForReject, setSelectedSubmissionForReject] = useState<any>(null);
    const [rejectionReasonInput, setRejectionReasonInput] = useState('');
    const [paymentStatus, setPaymentStatus] = useState<any>(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showRetryConfirmModal, setShowRetryConfirmModal] = useState(false);
    const [isRetryPaymentFlow, setIsRetryPaymentFlow] = useState(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [isDeletingCampaign, setIsDeletingCampaign] = useState(false);
    const [isUpdatingCampaignStatus, setIsUpdatingCampaignStatus] = useState(false);
    const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
    const [showDeleteSuccessModal, setShowDeleteSuccessModal] = useState(false);

    // Charger les influenceurs acceptés
    useEffect(() => {
        const fetchAcceptedInfluencers = async () => {
            if (!campaignId) return;
            
            setLoadingMembers(true);
            try {
                const applications = await campaignService.getCampaignApplications(campaignId);
                const acceptedApps = applications.filter((app: any) => app.status === 'accepted');
                
                // Transformer en format members
                const transformedMembers = acceptedApps.map((app: any, index: number) => ({
                    id: app.influencer_id,
                    name: app.influencer_name || 'Influenceur',
                    username: app.influencer_email?.split('@')[0] || 'user',
                    avatar: app.influencer_avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(app.influencer_name || 'User') + '&background=FF6B35&color=fff',
                    followers: app.influencer_followers || 0,
                    engagement: app.influencer_engagement || 0,
                    rating: 4.5,
                    postsCreated: 0,
                    requiredPosts: requiredPosts,
                    status: 'active' as const,
                    assignedBudget: app.assigned_budget || 0,
                }));
                
                // Charger les budgets assignés
                const budgets: {[key: string]: number} = {};
                acceptedApps.forEach((app: any) => {
                    if (app.assigned_budget) {
                        budgets[app.influencer_id.toString()] = app.assigned_budget;
                    }
                });
                setInfluencerBudgets(budgets);
                
                setMembers(transformedMembers);
            } catch (err) {
                console.error('Error loading accepted influencers:', err);
            } finally {
                setLoadingMembers(false);
            }
        };

        fetchAcceptedInfluencers();
    }, [campaignId, requiredPosts]);

    // Charger les données de la campagne
    useEffect(() => {
        const fetchCampaign = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await campaignService.getCampaignDetails(campaignId);
                console.log('📥 Campaign data:', data);
                
                // Calculer le nombre de posts requis basé sur les milestones
                let postsRequired = 1; // Par défaut 1 post
                if (data.milestones && Array.isArray(data.milestones) && data.milestones.length > 0) {
                    postsRequired = data.milestones.length;
                }
                setRequiredPosts(postsRequired);
                console.log('📊 Posts requis basé sur milestones:', postsRequired);
                
                // Charger aussi les applications pour compter
                let applicationsCount = 0;
                let acceptedCount = 0;
                try {
                    const apps = await campaignService.getCampaignApplications(campaignId);
                    applicationsCount = apps.length;
                    acceptedCount = apps.filter((app: any) => app.status === 'accepted').length;
                } catch (err) {
                    console.error('Error loading applications count:', err);
                }
                
                // Parse campaign_data
                let campaignData = null;
                try {
                    campaignData = data.campaign_data ? JSON.parse(data.campaign_data) : null;
                } catch (e) {
                    console.error('Error parsing campaign_data:', e);
                }

                const submissions = Array.isArray(campaignData?.publication_submissions)
                    ? campaignData.publication_submissions.map((submission: any) => ({
                        submission_id: String(submission.submission_id || `${submission.influencer_id}-${submission.milestone_id}`),
                        influencer_id: submission.influencer_id,
                        influencer_name: submission.influencer_name || 'Influenceur',
                        milestone_id: submission.milestone_id,
                        milestone_title: submission.milestone_title || 'Publication',
                        milestone_date: submission.milestone_date,
                        publication_url: submission.publication_url,
                        submitted_at: submission.submitted_at,
                        moderation_status: submission.moderation_status || 'pending',
                        rejection_reason: submission.rejection_reason || null,
                        reviewed_at: submission.reviewed_at || null
                    }))
                    : [];

                setPublicationSubmissions(submissions);

                // Check payment status
                let latestPaymentStatus: any = { paymentExists: false, status: null };
                try {
                    const fetchedPaymentStatus = await paymentService.getCampaignPaymentStatus(campaignId);
                    latestPaymentStatus = fetchedPaymentStatus;
                    setPaymentStatus(fetchedPaymentStatus);
                    console.log('💳 Payment status:', fetchedPaymentStatus);
                } catch (err) {
                    console.log('ℹ️ Aucun paiement trouvé pour cette campagne');
                    setPaymentStatus({ paymentExists: false });
                }

                // Map template to category
                const categoryMap: { [key: string]: string } = {
                    'product-launch': 'Lancement de Produit',
                    'brand-awareness': 'Notoriété de Marque',
                    'event-promotion': 'Promotion d\'Événement',
                    'seasonal-campaign': 'Campagne Saisonnière',
                    'ugc-campaign': 'Contenu Généré par Utilisateurs',
                    'influencer-takeover': 'Prise de Contrôle par Influenceur',
                };

                // Calculate status display while enforcing payment rule:
                // without a completed payment, campaign must remain draft.
                const hasCompletedPayment = Boolean(latestPaymentStatus?.paymentExists && latestPaymentStatus?.status === 'completed');
                let displayStatus: 'active' | 'draft' | 'completed' | 'closed' = 'active';
                if (data.status === 'cancelled' || data.status === 'canceled') {
                    displayStatus = 'closed';
                } else if (!hasCompletedPayment || data.status === 'draft' || data.status === 'pending') {
                    displayStatus = 'draft';
                } else if (data.start_date && data.end_date) {
                    const now = new Date();
                    const startDate = new Date(data.start_date);
                    const endDate = new Date(data.end_date);
                    if (now < startDate) {
                        displayStatus = 'draft';
                    } else if (now >= startDate && now <= endDate) {
                        displayStatus = 'active';
                    } else if (now > endDate) {
                        displayStatus = 'completed';
                    }
                }

                // Transform data
                const transformedCampaign = {
                    id: data.id,
                    title: data.title,
                    company: data.company_name || 'Mon Entreprise',
                    description: data.description,
                    category: categoryMap[data.template_id] || 'Campagne',
                    status: displayStatus,
                    backendStatus: data.status,
                    budget: data.budget || 0,
                    startDate: data.start_date,
                    endDate: data.end_date,
                    image: campaignData?.bannerImage || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800',
                    applications: applicationsCount,
                    accepted: acceptedCount,
                    views: 0, // TODO: implement view tracking
                    objectives: data.objective ? [data.objective] : [],
                    deliverables: campaignData?.deliverables ? campaignData.deliverables.split('\n').filter((d: string) => d.trim()) : [],
                    requirements: campaignData?.requirements,
                    targetAudience: data.target_audience,
                    // Template-specific fields
                    location: campaignData?.location,
                    eventDate: campaignData?.event_date,
                    eventTime: campaignData?.event_time,
                    productName: campaignData?.product_name,
                    launchDate: campaignData?.launch_date,
                    // GPS coordinates
                    latitude: campaignData?.latitude,
                    longitude: campaignData?.longitude,
                };

                setCampaign(transformedCampaign);
            } catch (err: any) {
                console.error('❌ Error loading campaign:', err);
                setError(err.message || 'Impossible de charger la campagne');
            } finally {
                setLoading(false);
            }
        };

        if (campaignId) {
            fetchCampaign();
        }
    }, [campaignId]);

    const complaintReasons = [
        'Non-respect des délais',
        'Contenu de mauvaise qualité',
        'Non-respect du brief',
        'Comportement inapproprié',
        'Manquement aux engagements contractuels',
        'Autre',
    ];

    const handleOpenComplaint = (influencer: any) => {
        setSelectedInfluencer(influencer);
        setShowComplaintModal(true);
    };

    const handleOpenRating = (influencer: any) => {
        setSelectedInfluencerForRating(influencer);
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
            await campaignService.rateInfluencer(selectedInfluencerForRating.id, {
                rating,
                comment: ratingComment,
                campaign_id: campaignId
            });
            
            alert('✅ Notation envoyée avec succès !');
            setShowRatingModal(false);
            setRating(0);
            setRatingComment('');
            setSelectedInfluencerForRating(null);
        } catch (error) {
            console.error('Error submitting rating:', error);
            alert('Erreur lors de l\'envoi de la notation');
        } finally {
            setIsSubmittingRating(false);
        }
    };

    const handleSubmitComplaint = async () => {
        if (!complaintReason || !complaintDetails.trim()) {
            alert('Veuillez remplir tous les champs');
            return;
        }

        setIsSubmittingComplaint(true);

        try {
            await campaignService.submitComplaint(campaignId, {
                influencer_id: selectedInfluencer.id,
                reason: complaintReason,
                details: complaintDetails
            });

            setSuccessMessage('Plainte envoyée avec succès. Notre équipe va examiner votre demande.');
            setShowSuccessModal(true);
            setShowComplaintModal(false);
            setComplaintReason('');
            setComplaintDetails('');
            setSelectedInfluencer(null);
            
            setTimeout(() => {
                setShowSuccessModal(false);
            }, 3000);
        } catch (error: any) {
            console.error('Error submitting complaint:', error);
            setSuccessMessage(error.message || 'Erreur lors de l\'envoi de la plainte');
            setShowSuccessModal(true);
        } finally {
            setIsSubmittingComplaint(false);
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const getProgressPercentage = (created: number, required: number) => {
        return Math.round((created / required) * 100);
    };

    const handleProcessPayment = async (phoneNumber?: string) => {
        if (!campaign) return;

        if (!phoneNumber) {
            setShowPaymentModal(true);
            return;
        }

        setIsProcessingPayment(true);

        try {
            // Initiate payment with single return URL
            // MoneyFusion handles both success and cancellation with return_url
            const paymentResponse = await paymentService.initiateCampaignPayment(
                campaignId,
                campaign.budget,
                `${typeof window !== 'undefined' ? window.location.origin : ''}/campaign-creation-studio/${campaignId}?payment_return=moneyfusion`,
                phoneNumber.trim(),
                isRetryPaymentFlow
            );

            const checkoutUrl = paymentResponse?.paymentUrl || paymentResponse?.url;
            if (checkoutUrl) {
                // Redirect to MoneyFusion payment gateway
                window.location.href = checkoutUrl;
            } else {
                throw new Error('MoneyFusion n\'a pas renvoyé de lien de paiement.');
            }
        } catch (error: any) {
            console.error('❌ Erreur paiement:', error);
            setSuccessMessage(error.message || 'Erreur lors du paiement');
            setShowSuccessModal(true);
        } finally {
            setIsProcessingPayment(false);
            setShowPaymentModal(false);
            setShowRetryConfirmModal(false);
            setIsRetryPaymentFlow(false);
        }
    };

    const handleOpenRetryPayment = () => {
        setIsRetryPaymentFlow(true);
        setShowRetryConfirmModal(true);
    };

    const handleConfirmRetryPayment = () => {
        setShowRetryConfirmModal(false);
        setShowPaymentModal(true);
    };

    const formatDateTime = (value?: string | null) => {
        if (!value) return '—';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '—';

        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }) + ' ' + date.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadgeClass = (status: string) => {
        if (status === 'approved') return 'bg-success/10 text-success border border-success/20';
        if (status === 'rejected') return 'bg-error/10 text-error border border-error/20';
        return 'bg-warning/10 text-warning border border-warning/20';
    };

    const getStatusLabel = (status: string) => {
        if (status === 'approved') return 'Validé';
        if (status === 'rejected') return 'Rejeté';
        return 'En attente';
    };

    const handleReviewSubmission = async (submission: any, status: 'approved' | 'rejected', rejectionReason = '') => {
        try {
            setReviewingSubmissionId(submission.submission_id);

            await campaignService.reviewPublicationSubmission(campaignId, {
                submissionId: submission.submission_id,
                status,
                rejectionReason
            });

            setPublicationSubmissions((prev) =>
                prev.map((item) =>
                    item.submission_id === submission.submission_id
                        ? {
                              ...item,
                              moderation_status: status,
                              rejection_reason: status === 'rejected' ? (rejectionReason || 'Lien non conforme, merci de le mettre à jour.') : null,
                              reviewed_at: new Date().toISOString()
                          }
                        : item
                )
            );

            setSuccessMessage(status === 'approved' ? 'Publication validée avec succès.' : 'Publication rejetée. Notification envoyée à l\'influenceur.');
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
        } catch (error: any) {
            setSuccessMessage(error.message || 'Erreur lors de la revue de la publication.');
            setShowSuccessModal(true);
        } finally {
            setReviewingSubmissionId(null);
        }
    };

    const openRejectModal = (submission: any) => {
        setSelectedSubmissionForReject(submission);
        setRejectionReasonInput(submission?.rejection_reason || '');
        setShowRejectModal(true);
    };

    const closeRejectModal = () => {
        if (reviewingSubmissionId) return;
        setShowRejectModal(false);
        setSelectedSubmissionForReject(null);
        setRejectionReasonInput('');
    };

    const confirmRejectSubmission = async () => {
        if (!selectedSubmissionForReject) return;

        await handleReviewSubmission(selectedSubmissionForReject, 'rejected', rejectionReasonInput.trim());
        setShowRejectModal(false);
        setSelectedSubmissionForReject(null);
        setRejectionReasonInput('');
    };

    // Fonctions de gestion des budgets
    const handleBudgetChange = (influencerId: string | number, value: string) => {
        const numValue = parseFloat(value) || 0;
        setInfluencerBudgets(prev => ({
            ...prev,
            [influencerId.toString()]: numValue
        }));
        setBudgetError('');
    };

    const getTotalAssignedBudget = () => {
        return Object.values(influencerBudgets).reduce((sum, budget) => sum + budget, 0);
    };

    const getRemainingBudget = () => {
        if (!campaign) return 0;
        return campaign.budget - getTotalAssignedBudget();
    };

    const validateBudgets = () => {
        const total = getTotalAssignedBudget();
        if (total > campaign.budget) {
            setBudgetError(`Le budget total assigné (${total.toLocaleString('fr-FR')} XOF) dépasse le budget de la campagne (${campaign.budget.toLocaleString('fr-FR')} XOF)`);
            return false;
        }
        return true;
    };

    const handleSaveBudgets = async () => {
        if (!validateBudgets()) return;

        setIsSavingBudgets(true);
        try {
            await campaignService.updateInfluencerBudgets(campaignId, influencerBudgets);
            setSuccessMessage('Budgets assignés avec succès !');
            setShowSuccessModal(true);
            setTimeout(() => {
                setShowSuccessModal(false);
            }, 3000);
        } catch (error) {
            console.error('Error saving budgets:', error);
            setSuccessMessage('Erreur lors de la sauvegarde des budgets');
            setShowSuccessModal(true);
        } finally {
            setIsSavingBudgets(false);
        }
    };

    const getCampaignListPathByRole = () => {
        const role = authService.getUser()?.role;
        if (role === 'admin') return '/admin/campaigns';
        if (role === 'company') return '/campaign-creation-studio';
        return '/campaigns';
    };

    const handleDeleteCampaign = async () => {
        if (!campaign) return;

        try {
            setIsDeletingCampaign(true);
            await campaignService.deleteCampaign(campaignId);
            setShowDeleteConfirmModal(false);
            setShowDeleteSuccessModal(true);
        } catch (error: any) {
            console.error('Erreur suppression campagne:', error);
            setSuccessMessage(error.message || 'Erreur lors de la suppression de la campagne');
            setShowSuccessModal(true);
        } finally {
            setIsDeletingCampaign(false);
        }
    };

    const handlePauseCampaign = async () => {
        if (!campaign || isUpdatingCampaignStatus) return;

        const canPause = campaign.backendStatus === 'open' || campaign.backendStatus === 'ongoing';
        if (!canPause) {
            setSuccessMessage('La mise en pause est autorisée uniquement pour une campagne en statut open ou ongoing.');
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
            return;
        }

        try {
            setIsUpdatingCampaignStatus(true);
            await campaignService.updateCampaignStatus(campaignId, { status: 'draft' });
            setCampaign((prev: any) => prev ? { ...prev, status: 'draft', backendStatus: 'draft' } : prev);
            setSuccessMessage('Campagne mise en pause avec succès.');
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
        } catch (error: any) {
            setSuccessMessage(error.message || 'Erreur lors de la mise en pause de la campagne');
            setShowSuccessModal(true);
        } finally {
            setIsUpdatingCampaignStatus(false);
        }
    };

    const handleResumeCampaign = async () => {
        if (!campaign || isUpdatingCampaignStatus) return;

        const hasCompletedPayment = Boolean(paymentStatus?.paymentExists && paymentStatus?.status === 'completed');
        if (!hasCompletedPayment || campaign.backendStatus !== 'draft') {
            setSuccessMessage('La relance est disponible uniquement pour une campagne en pause avec paiement confirmé.');
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
            return;
        }

        const now = new Date();
        const startDate = campaign.startDate ? new Date(campaign.startDate) : null;
        const endDate = campaign.endDate ? new Date(campaign.endDate) : null;

        let nextStatus: 'open' | 'ongoing' = 'open';
        if (
            startDate &&
            !Number.isNaN(startDate.getTime()) &&
            startDate <= now &&
            (!endDate || Number.isNaN(endDate.getTime()) || endDate >= now)
        ) {
            nextStatus = 'ongoing';
        }

        try {
            setIsUpdatingCampaignStatus(true);
            await campaignService.updateCampaignStatus(campaignId, { status: nextStatus });
            setCampaign((prev: any) => prev ? {
                ...prev,
                backendStatus: nextStatus,
                status: 'active'
            } : prev);
            setSuccessMessage('Campagne relancée avec succès.');
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
        } catch (error: any) {
            setSuccessMessage(error.message || 'Erreur lors de la relance de la campagne');
            setShowSuccessModal(true);
        } finally {
            setIsUpdatingCampaignStatus(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <PaymentPhoneModal
                isOpen={showPaymentModal}
                baseAmount={campaign?.budget || 0}
                totalAmount={(campaign?.budget || 0) * 1.05}
                isProcessing={isProcessingPayment}
                onClose={() => setShowPaymentModal(false)}
                onConfirm={handleProcessPayment}
            />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    {/* Back Button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors mb-6"
                    >
                        <Icon name="ArrowLeftIcon" size={20} />
                        <span className="text-sm font-medium">Retour aux campagnes</span>
                    </button>

                    {campaign && !loading && !error && (
                        <div className="mb-6 flex justify-end">
                            <button
                                onClick={handleDeleteCampaign}
                                disabled={isDeletingCampaign}
                                className="px-4 py-2.5 bg-error text-white rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <Icon name="TrashIcon" size={18} variant="outline" />
                                <span>{isDeletingCampaign ? 'Suppression...' : 'Supprimer la campagne'}</span>
                            </button>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-accent mx-auto mb-4"></div>
                                <p className="text-text-secondary font-body">Chargement de la campagne...</p>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="bg-card rounded-xl shadow-warm-lg p-8 text-center">
                            <Icon name="ExclamationTriangleIcon" size={64} variant="outline" className="text-error mx-auto mb-4" />
                            <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">Erreur de chargement</h2>
                            <p className="text-text-secondary mb-6">{error}</p>
                            <button
                                onClick={() => router.back()}
                                className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                            >
                                Retour
                            </button>
                        </div>
                    )}

                    {/* Campaign Content */}
                    {campaign && !loading && !error && (
                        <>
                            {/* Campaign Header */}
                            <div className="bg-card rounded-xl shadow-warm-lg overflow-hidden mb-8">
                                <div className="relative h-64">
                                    <img 
                                        src={campaign.image} 
                                        alt={campaign.title} 
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800';
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                                    <div className="absolute bottom-6 left-6 right-6">
                                        <h1 className="text-3xl md:text-4xl font-headline font-bold text-white mb-2">{campaign.title}</h1>
                                        <p className="text-white/90">{campaign.category}</p>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div className="text-center p-4 bg-muted rounded-lg">
                                            <p className="text-2xl font-headline font-bold text-brand-primary">{campaign.applications}</p>
                                            <p className="text-sm text-text-secondary">Candidatures</p>
                                        </div>
                                        <div className="text-center p-4 bg-muted rounded-lg">
                                            <p className="text-2xl font-headline font-bold text-success">{campaign.accepted}</p>
                                            <p className="text-sm text-text-secondary">Influenceurs</p>
                                        </div>
                                       
                                        <div className="text-center p-4 bg-muted rounded-lg">
                                            <p className="text-2xl font-headline font-bold text-brand-accent">{campaign.budget.toLocaleString('fr-FR')} XOF</p>
                                            <p className="text-sm text-text-secondary">Budget</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="bg-card rounded-xl shadow-warm-md p-2 mb-6">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setActiveTab('overview')}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'overview'
                                                ? 'bg-brand-accent text-white shadow-brand-md'
                                                : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                            }`}
                                    >
                                        <Icon name="DocumentTextIcon" size={20} variant={activeTab === 'overview' ? 'solid' : 'outline'} />
                                        <span>Vue d'ensemble</span>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('members')}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'members'
                                                ? 'bg-brand-accent text-white shadow-brand-md'
                                                : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                            }`}
                                    >
                                        <Icon name="UserGroupIcon" size={20} variant={activeTab === 'members' ? 'solid' : 'outline'} />
                                        <span>Influenceurs ({members.length})</span>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('submissions')}
                                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'submissions'
                                                ? 'bg-brand-accent text-white shadow-brand-md'
                                                : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                            }`}
                                    >
                                        <Icon name="DocumentCheckIcon" size={20} variant={activeTab === 'submissions' ? 'solid' : 'outline'} />
                                        <span>Contenus soumis ({publicationSubmissions.length})</span>
                                    </button>
                                </div>
                            </div>

                            {/* Tab Content */}
                            {activeTab === 'overview' && (
                                <div className="space-y-8">
                                    {/* Payment Alert */}
                                    {paymentStatus && !paymentStatus.paymentExists && (
                                        <div className="bg-warning/10 border border-warning rounded-xl p-6">
                                            <div className="flex items-start gap-4">
                                                <Icon name="ExclamationTriangleIcon" size={24} className="text-warning flex-shrink-0 mt-1" />
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-bold text-warning mb-2">
                                                        Paiement requis
                                                    </h3>
                                                    <p className="text-text-secondary mb-4">
                                                        Cette campagne n'a pas encore été payée. Cliquez sur le bouton ci-dessous pour procéder au paiement via MoneyFusion.
                                                    </p>
                                                    <button
                                                        onClick={() => setShowPaymentModal(true)}
                                                        className="px-6 py-2.5 bg-warning text-white rounded-lg font-semibold hover:opacity-90 transition-all flex items-center gap-2"
                                                    >
                                                        <Icon name="CreditCardIcon" size={18} variant="outline" />
                                                        <span>Procéder au paiement</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {paymentStatus && paymentStatus.paymentExists && paymentStatus.status !== 'completed' && (
                                        <div className="bg-info/10 border border-brand-accent rounded-xl p-6">
                                            <div className="flex items-start gap-4">
                                                <Icon name="ClockIcon" size={24} className="text-brand-accent flex-shrink-0 mt-1" />
                                                <div>
                                                    <h3 className="text-lg font-bold text-brand-accent mb-2">
                                                        Paiement en attente
                                                    </h3>
                                                    <p className="text-text-secondary">
                                                        Le paiement de cette campagne est en cours. Statut: <span className="font-semibold">{paymentStatus.status}</span>
                                                    </p>
                                                    {paymentStatus.status === 'pending' && (
                                                        <button
                                                            onClick={handleOpenRetryPayment}
                                                            className="mt-4 px-6 py-2.5 bg-brand-accent text-white rounded-lg font-semibold hover:opacity-90 transition-all flex items-center gap-2"
                                                        >
                                                            <Icon name="ArrowPathIcon" size={18} variant="outline" />
                                                            <span>Réessayer le paiement</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {paymentStatus && paymentStatus.paymentExists && paymentStatus.status === 'completed' && (
                                        <div className="bg-success/10 border border-success rounded-xl p-6">
                                            <div className="flex items-start gap-4">
                                                <Icon name="CheckCircleIcon" size={24} className="text-success flex-shrink-0 mt-1" />
                                                <div>
                                                    <h3 className="text-lg font-bold text-success mb-2">
                                                        Paiement confirmé
                                                    </h3>
                                                    <p className="text-text-secondary">
                                                        Le paiement de cette campagne a été validé avec succès.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2 space-y-6">
                                        {/* Description */}
                                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                                            <h2 className="text-xl font-headline font-bold text-text-primary mb-4">Description</h2>
                                            <p className="text-text-secondary">{campaign.description}</p>
                                        </div>

                                        {/* Target Audience */}
                                        {campaign.targetAudience && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                                    <Icon name="UserGroupIcon" size={24} className="text-brand-accent" />
                                                    Public Cible
                                                </h2>
                                                <p className="text-text-secondary">{campaign.targetAudience}</p>
                                            </div>
                                        )}

                                        {/* Objectives */}
                                        {campaign.objectives.length > 0 && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                                    <Icon name="TargetIcon" size={24} className="text-brand-accent" />
                                                    Objectifs
                                                </h2>
                                                <ul className="space-y-3">
                                                    {campaign.objectives.map((objective: string, index: number) => (
                                                        <li key={index} className="flex items-start gap-3">
                                                            <Icon name="CheckCircleIcon" size={20} className="text-success flex-shrink-0 mt-0.5" />
                                                            <span className="text-text-secondary">{objective}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Deliverables */}
                                        {campaign.deliverables.length > 0 && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                                    <Icon name="DocumentCheckIcon" size={24} className="text-brand-accent" />
                                                    Livrables
                                                </h2>
                                                <ul className="space-y-3">
                                                    {campaign.deliverables.map((deliverable: string, index: number) => (
                                                        <li key={index} className="flex items-start gap-3">
                                                            <Icon name="DocumentTextIcon" size={20} className="text-brand-primary flex-shrink-0 mt-0.5" />
                                                            <span className="text-text-secondary">{deliverable}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Requirements */}
                                        {campaign.requirements && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                                    <Icon name="ExclamationCircleIcon" size={24} className="text-warning" />
                                                    Exigences
                                                </h2>
                                                <p className="text-text-secondary">{campaign.requirements}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-6">
                                        {/* Dates */}
                                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                                            <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Dates</h3>
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-sm text-text-secondary mb-1">Début</p>
                                                    <p className="font-semibold text-text-primary">
                                                        {new Date(campaign.startDate).toLocaleDateString('fr-FR', { 
                                                            day: 'numeric', 
                                                            month: 'long', 
                                                            year: 'numeric' 
                                                        })}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-text-secondary mb-1">Fin</p>
                                                    <p className="font-semibold text-text-primary">
                                                        {new Date(campaign.endDate).toLocaleDateString('fr-FR', { 
                                                            day: 'numeric', 
                                                            month: 'long', 
                                                            year: 'numeric' 
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Template-specific fields */}
                                        {(campaign.location || campaign.eventDate || campaign.productName || campaign.launchDate) && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Informations Spécifiques</h3>
                                                <div className="space-y-3">
                                                    {campaign.location && (
                                                        <div>
                                                            <p className="text-sm text-text-secondary mb-1">Lieu</p>
                                                            <p className="font-semibold text-text-primary">{campaign.location}</p>
                                                        </div>
                                                    )}
                                                    {campaign.eventDate && (
                                                        <div>
                                                            <p className="text-sm text-text-secondary mb-1">Date de l'Événement</p>
                                                            <p className="font-semibold text-text-primary">
                                                                {new Date(campaign.eventDate).toLocaleDateString('fr-FR', { 
                                                                    day: 'numeric', 
                                                                    month: 'long', 
                                                                    year: 'numeric' 
                                                                })}
                                                                {campaign.eventTime && (
                                                                    <span className="ml-2 text-brand-accent">
                                                                        à {campaign.eventTime}
                                                                    </span>
                                                                )}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {campaign.productName && (
                                                        <div>
                                                            <p className="text-sm text-text-secondary mb-1">Produit</p>
                                                            <p className="font-semibold text-text-primary">{campaign.productName}</p>
                                                        </div>
                                                    )}
                                                    {campaign.launchDate && (
                                                        <div>
                                                            <p className="text-sm text-text-secondary mb-1">Date de Lancement</p>
                                                            <p className="font-semibold text-text-primary">
                                                                {new Date(campaign.launchDate).toLocaleDateString('fr-FR', { 
                                                                    day: 'numeric', 
                                                                    month: 'long', 
                                                                    year: 'numeric' 
                                                                })}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Map Location */}
                                        {campaign.location && campaign.latitude && campaign.longitude && (
                                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                                    <Icon name="MapPinIcon" size={20} className="text-brand-accent" />
                                                    Localisation
                                                </h3>
                                                <div className="relative h-64 rounded-lg overflow-hidden bg-muted mb-3">
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        frameBorder="0"
                                                        style={{ border: 0 }}
                                                        src={`https://www.google.com/maps?q=${campaign.latitude},${campaign.longitude}&hl=fr&z=14&output=embed`}
                                                        allowFullScreen
                                                    />
                                                </div>
                                                <a
                                                    href={`https://www.google.com/maps?q=${campaign.latitude},${campaign.longitude}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-brand-accent hover:underline flex items-center gap-1"
                                                >
                                                    Ouvrir dans Google Maps
                                                    <Icon name="ArrowTopRightOnSquareIcon" size={14} />
                                                </a>
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                                            <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Actions</h3>
                                            <div className="space-y-3">
                                                <Link 
                                                    href={`/campaign-creation-studio?edit=${campaign.id}`}
                                                    className="w-full px-4 py-3 border border-border rounded-lg hover:bg-muted transition-colors text-left flex items-center gap-3"
                                                >
                                                    <Icon name="PencilIcon" size={20} className="text-brand-primary" />
                                                    <span className="font-medium">Modifier la campagne</span>
                                                </Link>
                                                {campaign.backendStatus === 'draft' && paymentStatus?.paymentExists && paymentStatus?.status === 'completed' ? (
                                                    <button
                                                        onClick={handleResumeCampaign}
                                                        disabled={isUpdatingCampaignStatus}
                                                        className="w-full px-4 py-3 border border-success text-success rounded-lg hover:bg-success/10 transition-colors text-left flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Icon name="PlayIcon" size={20} className="text-success" />
                                                        <span className="font-medium">
                                                            {isUpdatingCampaignStatus ? 'Relance...' : 'Relancer la campagne'}
                                                        </span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={handlePauseCampaign}
                                                        disabled={
                                                            isUpdatingCampaignStatus ||
                                                            !(campaign.backendStatus === 'open' || campaign.backendStatus === 'ongoing')
                                                        }
                                                        className="w-full px-4 py-3 border border-border rounded-lg hover:bg-muted transition-colors text-left flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Icon name="PauseIcon" size={20} className="text-warning" />
                                                        <span className="font-medium">
                                                            {isUpdatingCampaignStatus ? 'Mise en pause...' : 'Mettre en pause'}
                                                        </span>
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setShowDeleteConfirmModal(true)}
                                                    disabled={isDeletingCampaign}
                                                    className="w-full px-4 py-3 border border-error text-error rounded-lg hover:bg-error/10 transition-colors text-left flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <Icon name="TrashIcon" size={20} className="text-error" />
                                                    <span className="font-medium">Supprimer la campagne</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                 </div>
                            )}

                            {activeTab === 'members' && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">Influenceurs Participants</h2>
                                        <p className="text-text-secondary">Gérez les influenceurs acceptés dans votre campagne et attribuez-leur un budget</p>
                                    </div>

                                    {/* Budget Summary */}
                                    <div className="bg-card rounded-xl shadow-warm-md p-6">
                                        <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Répartition du Budget</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="p-4 bg-muted rounded-lg">
                                                <p className="text-sm text-text-secondary mb-1">Budget Total</p>
                                                <p className="text-2xl font-headline font-bold text-text-primary">
                                                    {campaign?.budget?.toLocaleString('fr-FR')} XOF
                                                </p>
                                            </div>
                                            <div className="p-4 bg-muted rounded-lg">
                                                <p className="text-sm text-text-secondary mb-1">Budget Assigné</p>
                                                <p className={`text-2xl font-headline font-bold ${
                                                    getTotalAssignedBudget() > campaign?.budget ? 'text-error' : 'text-brand-accent'
                                                }`}>
                                                    {getTotalAssignedBudget().toLocaleString('fr-FR')} XOF
                                                </p>
                                            </div>
                                            <div className="p-4 bg-muted rounded-lg">
                                                <p className="text-sm text-text-secondary mb-1">Budget Restant</p>
                                                <p className={`text-2xl font-headline font-bold ${
                                                    getRemainingBudget() < 0 ? 'text-error' : 'text-success'
                                                }`}>
                                                    {getRemainingBudget().toLocaleString('fr-FR')} XOF
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {budgetError && (
                                            <div className="mt-4 p-4 bg-error/10 border border-error rounded-lg">
                                                <p className="text-sm text-error flex items-center gap-2">
                                                    <Icon name="ExclamationCircleIcon" size={20} />
                                                    {budgetError}
                                                </p>
                                            </div>
                                        )}

                                        <button
                                            onClick={handleSaveBudgets}
                                            disabled={isSavingBudgets || getTotalAssignedBudget() > campaign?.budget}
                                            className="mt-4 w-full px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {isSavingBudgets ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                    Enregistrement...
                                                </>
                                            ) : (
                                                <>
                                                    <Icon name="CheckIcon" size={20} />
                                                    Enregistrer les budgets
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 gap-6">
                                {members.map((member) => (
                                    <div
                                        key={member.id}
                                        className="bg-card rounded-xl shadow-warm-md p-6 hover:shadow-warm-lg transition-shadow"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center gap-6">
                                            {/* Influencer Info */}
                                            <div className="flex items-center gap-4 flex-1">
                                                <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0">
                                                    <AppImage src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                                                </div>

                                                <div className="flex-1">
                                                    <h3 className="font-headline font-bold text-text-primary text-lg mb-1">{member.name}</h3>
                                                    <p className="text-text-secondary text-sm mb-3">@{member.username}</p>

                                                    <div className="flex items-center gap-4 mb-3">
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <Icon name="UsersIcon" size={16} className="text-brand-primary" />
                                                            <span className="font-semibold">{formatNumber(member.followers)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <Icon name="ChartBarIcon" size={16} className="text-brand-accent" />
                                                            <span className="font-semibold">{member.engagement}%</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <Icon name="StarIcon" size={16} className="text-warning" />
                                                            <span className="font-semibold">{member.rating}</span>
                                                        </div>
                                                    </div>

                                                    {/* Progress */}
                                                    <div>
                                                        <div className="flex justify-between text-sm mb-1">
                                                            <span className="text-text-secondary">Progression</span>
                                                            <span className="font-semibold text-text-primary">
                                                                {member.postsCreated}/{member.requiredPosts} posts
                                                            </span>
                                                        </div>
                                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-brand-accent transition-all"
                                                                style={{ width: `${getProgressPercentage(member.postsCreated, member.requiredPosts)}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>

                                                    {/* Budget Assignment */}
                                                    <div className="mt-4 pt-4 border-t border-border">
                                                        <label className="block text-sm font-bold text-text-primary mb-2">
                                                            Budget Assigné (XOF)
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="number"
                                                                value={influencerBudgets[member.id] || 0}
                                                                onChange={(e) => handleBudgetChange(member.id, e.target.value)}
                                                                min="0"
                                                                max={campaign?.budget}
                                                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                                                placeholder="0"
                                                            />
                                                            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                                                <Icon name="CurrencyDollarIcon" size={20} className="text-text-secondary" />
                                                            </div>
                                                        </div>
                                                        {influencerBudgets[member.id] > 0 && (
                                                            <p className="mt-1 text-xs text-text-secondary">
                                                                {influencerBudgets[member.id].toLocaleString('fr-FR')} XOF assignés
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex md:flex-col gap-2">
                                                <Link
                                                    href={`/influencer/${member.id}`}
                                                    className="flex-1 md:flex-none px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors text-sm font-medium text-center flex items-center justify-center gap-2"
                                                >
                                                    <Icon name="UserIcon" size={16} />
                                                    <span>Voir profil</span>
                                                </Link>

                                                <button
                                                    onClick={() => handleOpenRating(member)}
                                                    className="flex-1 md:flex-none px-4 py-2 border border-warning text-warning rounded-lg hover:bg-warning/10 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                                                >
                                                    <Icon name="StarIcon" size={16} />
                                                    <span>Noter</span>
                                                </button>

                                                <button
                                                    onClick={() => handleOpenComplaint(member)}
                                                    className="flex-1 md:flex-none px-4 py-2 border border-error text-error rounded-lg hover:bg-error/10 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                                                >
                                                    <Icon name="ExclamationTriangleIcon" size={16} />
                                                    <span>Signaler</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'submissions' && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">Contenus soumis</h2>
                                <p className="text-text-secondary">Validez ou rejetez les liens de publication envoyés par les influenceurs.</p>
                            </div>

                            {publicationSubmissions.length === 0 ? (
                                <div className="bg-card rounded-xl shadow-warm-md p-8 text-center text-text-secondary">
                                    <Icon name="DocumentIcon" size={42} className="mx-auto mb-3 opacity-60" />
                                    <p>Aucun contenu n'a encore été soumis.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    {publicationSubmissions.map((submission) => (
                                        <div key={submission.submission_id} className="bg-card rounded-xl shadow-warm-md p-5 border border-border">
                                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
                                                <div>
                                                    <h3 className="text-lg font-bold text-text-primary">{submission.milestone_title}</h3>
                                                    <p className="text-sm text-text-secondary">Influenceur: {submission.influencer_name}</p>
                                                    <p className="text-sm text-text-secondary">Date prévue: {submission.milestone_date ? new Date(submission.milestone_date).toLocaleDateString('fr-FR') : '—'}</p>
                                                </div>
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold w-fit ${getStatusBadgeClass(submission.moderation_status)}`}>
                                                    {getStatusLabel(submission.moderation_status)}
                                                </span>
                                            </div>

                                            <div className="p-3 rounded-lg bg-muted/50 border border-border mb-4">
                                                <p className="text-xs text-text-secondary mb-1">Lien soumis</p>
                                                <a
                                                    href={submission.publication_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-brand-accent hover:underline break-all"
                                                >
                                                    {submission.publication_url}
                                                </a>
                                                <p className="text-xs text-text-secondary mt-2">Soumis le: {formatDateTime(submission.submitted_at)}</p>
                                                {submission.reviewed_at && (
                                                    <p className="text-xs text-text-secondary">Revu le: {formatDateTime(submission.reviewed_at)}</p>
                                                )}
                                                {submission.rejection_reason && (
                                                    <p className="text-xs text-error mt-1">Motif du rejet: {submission.rejection_reason}</p>
                                                )}
                                            </div>

                                            {submission.moderation_status === 'pending' && (
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        onClick={() => handleReviewSubmission(submission, 'approved')}
                                                        disabled={reviewingSubmissionId === submission.submission_id}
                                                        className="px-4 py-2 rounded-lg bg-success text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                                                    >
                                                        {reviewingSubmissionId === submission.submission_id ? 'Traitement...' : 'Valider'}
                                                    </button>
                                                    <button
                                                        onClick={() => openRejectModal(submission)}
                                                        disabled={reviewingSubmissionId === submission.submission_id}
                                                        className="px-4 py-2 rounded-lg bg-error text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                                                    >
                                                        {reviewingSubmissionId === submission.submission_id ? 'Traitement...' : 'Rejeter'}
                                                    </button>
                                                </div>
                                            )}

                                            {submission.moderation_status === 'rejected' && (
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        onClick={() => openRejectModal(submission)}
                                                        disabled={reviewingSubmissionId === submission.submission_id}
                                                        className="px-4 py-2 rounded-lg border border-error text-error text-sm font-semibold hover:bg-error/10 disabled:opacity-50"
                                                    >
                                                        {reviewingSubmissionId === submission.submission_id ? 'Traitement...' : 'Modifier le motif du refus'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
           

            {/* Complaint Modal */}
            {showComplaintModal && selectedInfluencer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-2xl w-full p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-headline font-bold text-text-primary">
                                Porter plainte
                            </h3>
                            <button
                                onClick={() => setShowComplaintModal(false)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                            >
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                                <div className="w-12 h-12 rounded-full overflow-hidden">
                                    <AppImage src={selectedInfluencer.avatar} alt={selectedInfluencer.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-semibold text-text-primary">{selectedInfluencer.name}</p>
                                    <p className="text-sm text-text-secondary">@{selectedInfluencer.username}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Raison de la plainte *
                                    </label>
                                    <select
                                        value={complaintReason}
                                        onChange={(e) => setComplaintReason(e.target.value)}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                    >
                                        <option value="">Sélectionnez une raison</option>
                                        {complaintReasons.map((reason) => (
                                            <option key={reason} value={reason}>{reason}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Détails et preuves *
                                    </label>
                                    <textarea
                                        value={complaintDetails}
                                        onChange={(e) => setComplaintDetails(e.target.value)}
                                        rows={6}
                                        placeholder="Décrivez en détail la situation et fournissez toutes les informations pertinentes..."
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                                    />
                                    <p className="text-xs text-text-secondary mt-1">
                                        Minimum 50 caractères ({complaintDetails.length}/50)
                                    </p>
                                </div>

                                <div className="bg-warning/10 border border-warning rounded-lg p-4">
                                    <p className="text-sm text-warning flex items-start gap-2">
                                        <Icon name="ExclamationTriangleIcon" size={16} className="flex-shrink-0 mt-0.5" />
                                        <span>
                                            Les plaintes abusives peuvent entraîner des sanctions. Assurez-vous que votre plainte est fondée et documentée.
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowComplaintModal(false)}
                                className="flex-1 px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmitComplaint}
                                disabled={isSubmittingComplaint || !complaintReason || complaintDetails.trim().length < 50}
                                className="flex-1 px-6 py-3 bg-error text-white rounded-lg font-bold hover:shadow-warm-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmittingComplaint ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Envoi...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icon name="PaperAirplaneIcon" size={20} />
                                        <span>Envoyer la plainte</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rating Modal */}
            {showRatingModal && selectedInfluencerForRating && (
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
                                    <AppImage src={selectedInfluencerForRating.avatar} alt={selectedInfluencerForRating.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-semibold text-text-primary">{selectedInfluencerForRating.name}</p>
                                    <p className="text-sm text-text-secondary">@{selectedInfluencerForRating.username}</p>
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

            {/* Reject Submission Modal */}
            {showRejectModal && selectedSubmissionForReject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-lg w-full p-6 md:p-8">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-xl font-headline font-bold text-text-primary">
                                {selectedSubmissionForReject?.moderation_status === 'rejected' ? 'Modifier le motif du refus' : 'Rejeter la publication'}
                            </h3>
                            <button
                                onClick={closeRejectModal}
                                disabled={!!reviewingSubmissionId}
                                className="p-2 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
                            >
                                <Icon name="XMarkIcon" size={22} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <p className="text-sm text-text-secondary mb-3">
                                Influenceur: <span className="font-semibold text-text-primary">{selectedSubmissionForReject.influencer_name}</span>
                            </p>
                            <p className="text-sm text-text-secondary mb-4">
                                Publication: <span className="font-semibold text-text-primary">{selectedSubmissionForReject.milestone_title}</span>
                            </p>

                            <label className="block text-sm font-bold text-text-primary mb-2">
                                Motif du refus (optionnel)
                            </label>
                            <textarea
                                value={rejectionReasonInput}
                                onChange={(e) => setRejectionReasonInput(e.target.value)}
                                rows={5}
                                maxLength={500}
                                placeholder="Expliquez pourquoi le lien est refusé et ce qui doit être corrigé..."
                                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                            />
                            <p className="text-xs text-text-secondary mt-1 text-right">{rejectionReasonInput.length}/500</p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={closeRejectModal}
                                disabled={!!reviewingSubmissionId}
                                className="flex-1 px-5 py-2.5 border border-border rounded-lg font-medium hover:bg-muted transition-colors disabled:opacity-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmRejectSubmission}
                                disabled={!!reviewingSubmissionId}
                                className="flex-1 px-5 py-2.5 bg-error text-white rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50"
                            >
                                {reviewingSubmissionId ? 'Traitement...' : 'Confirmer le refus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
                        </>
                    )}
                </div>
            </main>

            <PaymentPhoneModal
                isOpen={showPaymentModal}
                baseAmount={campaign?.budget || 0}
                isProcessing={isProcessingPayment}
                onClose={() => setShowPaymentModal(false)}
                onConfirm={handleProcessPayment}
            />

            {showRetryConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6 md:p-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">Confirmer le réessai</h3>
                            <button
                                onClick={() => setShowRetryConfirmModal(false)}
                                disabled={isProcessingPayment}
                                className="p-2 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
                            >
                                <Icon name="XMarkIcon" size={22} />
                            </button>
                        </div>

                        <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 mb-6">
                            <p className="text-sm text-text-secondary">
                                Si vous relancez le paiement, le paiement en cours sera automatiquement annulé et un nouveau paiement sera créé.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowRetryConfirmModal(false);
                                    setIsRetryPaymentFlow(false);
                                }}
                                disabled={isProcessingPayment}
                                className="flex-1 px-5 py-2.5 border border-border rounded-lg font-medium hover:bg-muted transition-colors disabled:opacity-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleConfirmRetryPayment}
                                disabled={isProcessingPayment}
                                className="flex-1 px-5 py-2.5 bg-brand-accent text-white rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50"
                            >
                                Oui, réessayer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmModal && campaign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6 md:p-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">Confirmer la suppression</h3>
                            <button
                                onClick={() => !isDeletingCampaign && setShowDeleteConfirmModal(false)}
                                disabled={isDeletingCampaign}
                                className="p-2 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
                            >
                                <Icon name="XMarkIcon" size={22} />
                            </button>
                        </div>

                        <div className="bg-error/10 border border-error/30 rounded-lg p-4 mb-6">
                            <p className="text-sm text-text-secondary">
                                Vous êtes sur le point de supprimer la campagne <span className="font-bold text-text-primary">{campaign.title}</span>.
                            </p>
                            <p className="text-sm text-error mt-2 font-semibold">
                                Cette action est irréversible.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirmModal(false)}
                                disabled={isDeletingCampaign}
                                className="flex-1 px-5 py-2.5 border border-border rounded-lg font-medium hover:bg-muted transition-colors disabled:opacity-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleDeleteCampaign}
                                disabled={isDeletingCampaign}
                                className="flex-1 px-5 py-2.5 bg-error text-white rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isDeletingCampaign ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Suppression...</span>
                                    </>
                                ) : (
                                    <span>Oui, supprimer</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Success Modal */}
            {showDeleteSuccessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
                    <div className="relative bg-card rounded-xl shadow-warm-lg max-w-sm w-full p-8 animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                                <Icon name="CheckCircleIcon" size={40} className="text-success" />
                            </div>
                            <h3 className="text-xl font-headline font-bold text-text-primary mb-2">Suppression réussie</h3>
                            <p className="text-text-secondary mb-6">La campagne a été supprimée avec succès.</p>
                            <button
                                onClick={() => {
                                    setShowDeleteSuccessModal(false);
                                    router.push(getCampaignListPathByRole());
                                }}
                                className="w-full px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                            >
                                Retour à la liste
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
                    <div className="relative bg-card rounded-xl shadow-warm-lg max-w-sm w-full p-8 animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-4 w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                                <Icon name="CheckCircleIcon" size={40} className="text-success" />
                            </div>
                            <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                                {successMessage.includes('Erreur') ? 'Erreur' : 'Succès'}
                            </h3>
                            <p className="text-text-secondary mb-6">
                                {successMessage}
                            </p>
                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className="w-full px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}