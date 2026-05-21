'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { Badge } from '@/components/ui/Badge';
import { campaignService } from '@/services/campaignService';
import { authService } from '@/services/authService';

interface PublicationMilestone {
    id: string;
    title: string;
    date: string;
    description?: string;
}

interface PublicationSubmission {
    submission_id?: string;
    milestone_id: string;
    publication_url: string;
    submitted_at: string;
    moderation_status?: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string | null;
}

export default function CampaignDetailPage() {
    const router = useRouter();
    const params = useParams();
    const campaignId = params.id as string;

    const [showApplicationModal, setShowApplicationModal] = useState(false);
    const [applicationMessage, setApplicationMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [applicationSuccess, setApplicationSuccess] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [campaign, setCampaign] = useState<any>(null);
    const [applicationStatus, setApplicationStatus] = useState<{
        hasApplied: boolean;
        status?: 'pending' | 'accepted' | 'rejected';
        appliedAt?: string;
    }>({ hasApplied: false });
    const [publicationLinks, setPublicationLinks] = useState<Record<string, string>>({});
    const [submittingMilestoneId, setSubmittingMilestoneId] = useState<string | null>(null);
    const [publicationFeedback, setPublicationFeedback] = useState<string | null>(null);

    // Charger les détails de la campagne depuis la BD
    useEffect(() => {
        const fetchCampaignDetails = async () => {
            try {
                setLoading(true);
                const data = await campaignService.getCampaignDetails(campaignId);
                console.log('📥 Détails campagne chargés:', data);

                // Parse campaign_data
                let campaignData = null;
                try {
                    campaignData = data.campaign_data ? JSON.parse(data.campaign_data) : {};
                } catch (e) {
                    console.error('Erreur parsing campaign_data:', e);
                    campaignData = {};
                }

                const currentUser = authService.getUser();
                const currentInfluencerId = currentUser?.userId;
                const milestones: PublicationMilestone[] = Array.isArray(campaignData.milestones)
                    ? campaignData.milestones.map((milestone: any, index: number) => ({
                          id: String(milestone.id || `${milestone.date || 'milestone'}-${index}`),
                          title: milestone.title || `Publication ${index + 1}`,
                          date: milestone.date,
                          description: milestone.description || ''
                      }))
                    : [];

                const mySubmissions: PublicationSubmission[] = Array.isArray(campaignData.publication_submissions)
                    ? campaignData.publication_submissions
                          .filter((submission: any) =>
                              currentInfluencerId ? Number(submission.influencer_id) === Number(currentInfluencerId) : false
                          )
                          .map((submission: any) => ({
                              submission_id: submission.submission_id,
                              milestone_id: String(submission.milestone_id),
                              publication_url: submission.publication_url,
                              submitted_at: submission.submitted_at,
                              moderation_status: submission.moderation_status || 'pending',
                              rejection_reason: submission.rejection_reason || null
                          }))
                    : [];

                const initialLinks = mySubmissions.reduce((acc: Record<string, string>, submission: PublicationSubmission) => {
                    acc[submission.milestone_id] = submission.publication_url;
                    return acc;
                }, {});

                setPublicationLinks(initialLinks);

                // Transformer les données pour l'affichage
                const transformedCampaign = {
                    id: data.id.toString(),
                    title: data.title,
                    company: data.company_name || 'Entreprise',
                    companyLogo: data.profile_image || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(data.company_name || 'Entreprise') + '&background=FF4D6A&color=fff',
                    companyBio: data.bio || '',
                    companyIndustry: data.industry || '',
                    description: data.description,
                    fullDescription: data.description,
                    category: data.objective || 'Général',
                    budget: data.budget,
                    deadline: data.end_date,
                    startDate: data.start_date,
                    image: campaignData.bannerImage || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800',
                    status: data.status,
                    // Champs spécifiques aux événements
                    location: campaignData.location || null,
                    eventDate: campaignData.event_date || null,
                    eventTime: campaignData.event_time || null,
                    latitude: campaignData.latitude || null,
                    longitude: campaignData.longitude || null,
                    // Champs spécifiques aux lancements de produits
                    productName: campaignData.product_name || null,
                    launchDate: campaignData.launch_date || null,
                    objectives: [
                        data.objective || 'Promouvoir la marque',
                        'Créer du contenu authentique',
                        'Engager votre audience',
                    ],
                    requirements: campaignData.requirements ? 
                        campaignData.requirements.split('\n').filter((r: string) => r.trim()) : 
                        ['Contenu de qualité professionnelle', 'Engagement avec votre audience'],
                    deliverables: campaignData.deliverables ? 
                        campaignData.deliverables.split('\n').filter((d: string) => d.trim()) : 
                        ['Contenu selon accord'],
                    benefits: [
                        `Rémunération de ${data.budget.toLocaleString('fr-FR')} XOF`,
                        'Collaboration avec une marque de qualité',
                        'Opportunités de partenariats futurs',
                    ],
                    publicationMilestones: milestones,
                    publicationSubmissions: mySubmissions
                };

                setCampaign(transformedCampaign);
                
                // Charger le statut de candidature
                try {
                    const appStatus = await campaignService.getApplicationStatus(campaignId);
                    setApplicationStatus(appStatus);
                    console.log('📋 Statut candidature:', appStatus);
                } catch (err) {
                    console.log('ℹ️ Pas de candidature existante');
                }
                
                setError(null);
            } catch (err: any) {
                console.error('❌ Erreur chargement détails campagne:', err);
                setError(err.message || 'Impossible de charger les détails de la campagne');
            } finally {
                setLoading(false);
            }
        };

        fetchCampaignDetails();
    }, [campaignId]);

    const handleApply = async () => {
        if (!applicationMessage.trim()) {
            alert('Veuillez ajouter un message de motivation');
            return;
        }

        if (applicationMessage.trim().length < 50) {
            alert('Le message doit contenir au moins 50 caractères');
            return;
        }

        setIsSubmitting(true);

        try {
            await campaignService.applyToCampaign(campaignId, applicationMessage.trim());
            
            setApplicationSuccess(true);
            setApplicationStatus({ hasApplied: true, status: 'pending' });
            
            setTimeout(() => {
                setShowApplicationModal(false);
                setApplicationSuccess(false);
                setApplicationMessage('');
            }, 2000);
        } catch (err: any) {
            alert(err.message || 'Erreur lors de l\'envoi de la candidature');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    };

    const getDateKey = (dateValue: string | Date) => {
        if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            return dateValue;
        }

        const date = new Date(dateValue);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const isMilestoneDue = (dateValue: string) => {
        const today = getDateKey(new Date());
        return getDateKey(dateValue) <= today;
    };

    const getSubmissionForMilestone = (milestoneId: string): PublicationSubmission | null => {
        const submissions: PublicationSubmission[] = Array.isArray(campaign?.publicationSubmissions)
            ? campaign.publicationSubmissions
            : [];

        return submissions.find((submission) => String(submission.milestone_id) === String(milestoneId)) || null;
    };

    const handleSubmitPublication = async (milestoneId: string) => {
        const publicationUrl = (publicationLinks[milestoneId] || '').trim();

        if (!publicationUrl) {
            setPublicationFeedback('Veuillez renseigner un lien de publication avant de valider.');
            return;
        }

        try {
            setSubmittingMilestoneId(milestoneId);
            setPublicationFeedback(null);

            await campaignService.submitPublicationLink(campaignId, {
                milestoneId,
                publicationUrl
            });

            setCampaign((prev: any) => {
                if (!prev) return prev;

                const existingSubmissions: PublicationSubmission[] = Array.isArray(prev.publicationSubmissions)
                    ? prev.publicationSubmissions
                    : [];

                const newSubmission: PublicationSubmission = {
                    milestone_id: milestoneId,
                    publication_url: publicationUrl,
                    submitted_at: new Date().toISOString()
                };

                const existingIndex = existingSubmissions.findIndex(
                    (submission) => String(submission.milestone_id) === String(milestoneId)
                );

                const updatedSubmissions = [...existingSubmissions];
                if (existingIndex >= 0) {
                    updatedSubmissions[existingIndex] = {
                        ...updatedSubmissions[existingIndex],
                        ...newSubmission
                    };
                } else {
                    updatedSubmissions.push(newSubmission);
                }

                return {
                    ...prev,
                    publicationSubmissions: updatedSubmissions
                };
            });

            setPublicationFeedback('Lien de publication enregistré avec succès.');
        } catch (error: any) {
            setPublicationFeedback(error.message || 'Erreur lors de l\'enregistrement du lien.');
        } finally {
            setSubmittingMilestoneId(null);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    {/* Back Button */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors mb-6"
                    >
                        <Icon name="ArrowLeftIcon" size={20} />
                        <span className="text-sm font-medium">Retour aux campagnes</span>
                    </button>

                    {/* Loading State */}
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-16">
                            <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-text-secondary">Chargement des détails...</p>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="bg-error/10 border border-error/20 rounded-lg p-6 text-center">
                            <Icon name="ExclamationCircleIcon" size={48} className="text-error mx-auto mb-3" />
                            <p className="text-error font-medium mb-2">Erreur de chargement</p>
                            <p className="text-text-secondary text-sm">{error}</p>
                            <button
                                onClick={() => router.back()}
                                className="mt-4 px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-primary transition-colors"
                            >
                                Retour
                            </button>
                        </div>
                    )}

                    {/* Campaign Content */}
                    {!loading && !error && campaign && (
                        <>
                    {/* Hero Section */}
                    <div className="bg-card rounded-xl shadow-warm-lg overflow-hidden mb-8">
                        <div className="relative h-48 md:h-56">
                            <AppImage
                                src={campaign.image}
                                alt={campaign.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

                            {/* Category Badge */}
                            <div className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg">
                                <p className="text-sm font-semibold text-text-primary">{campaign.category}</p>
                            </div>
                        </div>

                        <div className="p-6 md:p-8">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-full overflow-hidden">
                                            <AppImage src={campaign.companyLogo} alt={campaign.company} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-text-secondary">Proposé par</p>
                                            <p className="font-semibold text-text-primary">{campaign.company}</p>
                                        </div>
                                    </div>

                                    <h1 className="text-3xl md:text-4xl font-headline font-bold text-text-primary mb-4">
                                        {campaign.title}
                                    </h1>
                                    <p className="text-lg text-text-secondary mb-6">
                                        {campaign.fullDescription}
                                    </p>
                                </div>

                                <div className="md:ml-6">
                                    <div className="bg-muted rounded-lg p-6 min-w-[280px]">
                                        <div className="mb-4">
                                            <p className="text-sm text-text-secondary mb-1">Budget</p>
                                            <p className="text-3xl font-headline font-bold text-brand-primary">
                                                {campaign.budget.toLocaleString('fr-FR')} XOF
                                            </p>
                                        </div>
                                        <div className="space-y-2 text-sm mb-6">
                                            <div className="flex items-center gap-2 text-text-secondary">
                                                <Icon name="CalendarIcon" size={16} />
                                                <span>Début: {formatDate(campaign.startDate)}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-text-secondary">
                                                <Icon name="ClockIcon" size={16} />
                                                <span>Candidatures jusqu'au: {formatDate(campaign.deadline)}</span>
                                            </div>
                                        </div>
                                        {!applicationStatus.hasApplied ? (
                                            <button
                                                onClick={() => setShowApplicationModal(true)}
                                                className="w-full px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                                            >
                                                Postuler maintenant
                                            </button>
                                        ) : (
                                            <div className="w-full">
                                                {applicationStatus.status === 'pending' && (
                                                    <div className="px-6 py-3 bg-warning/10 border-2 border-warning text-warning rounded-lg font-bold text-center flex items-center justify-center gap-2">
                                                        <Icon name="ClockIcon" size={20} />
                                                        <span>En attente de réponse</span>
                                                    </div>
                                                )}
                                                {applicationStatus.status === 'accepted' && (
                                                    <div className="px-6 py-3 bg-success/10 border-2 border-success text-success rounded-lg font-bold text-center flex items-center justify-center gap-2">
                                                        <Icon name="CheckCircleIcon" size={20} />
                                                        <span>Candidature acceptée</span>
                                                    </div>
                                                )}
                                                {applicationStatus.status === 'rejected' && (
                                                    <div className="px-6 py-3 bg-error/10 border-2 border-error text-error rounded-lg font-bold text-center flex items-center justify-center gap-2">
                                                        <Icon name="XCircleIcon" size={20} />
                                                        <span>Candidature refusée</span>
                                                    </div>
                                                )}
                                                {applicationStatus.appliedAt && (
                                                    <p className="text-xs text-text-secondary text-center mt-2">
                                                        Postulé le {new Date(applicationStatus.appliedAt).toLocaleDateString('fr-FR', {
                                                            day: 'numeric',
                                                            month: 'long',
                                                            year: 'numeric'
                                                        })}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* Objectives */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Icon name="TargetIcon" size={24} className="text-brand-accent" />
                                    Objectifs de la campagne
                                </h2>
                                <ul className="space-y-3">
                                    {campaign.objectives.map((objective, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <Icon name="CheckCircleIcon" size={20} className="text-success flex-shrink-0 mt-0.5" />
                                            <span className="text-text-secondary">{objective}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Deliverables */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Icon name="DocumentTextIcon" size={24} className="text-brand-accent" />
                                    Livrables attendus
                                </h2>
                                <ul className="space-y-3">
                                    {campaign.deliverables.map((deliverable, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <Icon name="DocumentCheckIcon" size={20} className="text-brand-primary flex-shrink-0 mt-0.5" />
                                            <span className="text-text-secondary">{deliverable}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Requirements */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">
                                    Critères requis
                                </h3>
                                <ul className="space-y-3">
                                    {campaign.requirements.map((requirement, index) => (
                                        <li key={index} className="flex items-start gap-2 text-sm">
                                            <Icon name="CheckIcon" size={16} className="text-brand-accent flex-shrink-0 mt-1" />
                                            <span className="text-text-secondary">{requirement}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Benefits */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">
                                    Avantages
                                </h3>
                                <ul className="space-y-3">
                                    {campaign.benefits.map((benefit, index) => (
                                        <li key={index} className="flex items-start gap-2 text-sm">
                                            <Icon name="GiftIcon" size={16} className="text-success flex-shrink-0 mt-1" />
                                            <span className="text-text-secondary">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {applicationStatus.status === 'accepted' && (
                        <div className="mt-8 bg-card rounded-xl shadow-warm-md p-6 border border-border">
                            <h2 className="text-xl font-headline font-bold text-text-primary mb-2 flex items-center gap-2">
                                <Icon name="CalendarDaysIcon" size={22} className="text-brand-accent" />
                                Dates de publication
                            </h2>
                            <p className="text-sm text-text-secondary mb-5">
                                Si une date est arrivée, vous pouvez enregistrer votre lien de publication.
                            </p>

                            {publicationFeedback && (
                                <div className="mb-4 p-3 rounded-lg bg-brand-accent/10 border border-brand-accent/30 text-sm text-text-primary">
                                    {publicationFeedback}
                                </div>
                            )}

                            {Array.isArray(campaign.publicationMilestones) && campaign.publicationMilestones.length > 0 ? (
                                <div className="space-y-4">
                                    {campaign.publicationMilestones.map((milestone: PublicationMilestone) => {
                                        const due = isMilestoneDue(milestone.date);
                                        const submission = getSubmissionForMilestone(milestone.id);

                                        return (
                                            <div key={milestone.id} className="p-4 rounded-lg border border-border bg-background">
                                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">
                                                    <div>
                                                        <p className="font-semibold text-text-primary">{milestone.title}</p>
                                                        <p className="text-sm text-text-secondary">
                                                            Date: {formatDate(milestone.date)}
                                                        </p>
                                                        {milestone.description && (
                                                            <p className="text-sm text-text-secondary mt-1">{milestone.description}</p>
                                                        )}
                                                    </div>
                                                    <Badge variant={due ? 'success' : 'outline'}>
                                                        {due ? 'Publication ouverte' : 'Pas encore disponible'}
                                                    </Badge>
                                                </div>

                                                <div className="flex flex-col md:flex-row gap-3">
                                                    <input
                                                        type="url"
                                                        value={publicationLinks[milestone.id] || ''}
                                                        onChange={(e) =>
                                                            setPublicationLinks((prev) => ({
                                                                ...prev,
                                                                [milestone.id]: e.target.value
                                                            }))
                                                        }
                                                        placeholder="https://instagram.com/..."
                                                        className="flex-1 px-4 py-2.5 bg-card border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                                        disabled={!due}
                                                    />
                                                    <button
                                                        onClick={() => handleSubmitPublication(milestone.id)}
                                                        disabled={!due || submittingMilestoneId === milestone.id}
                                                        className="px-5 py-2.5 bg-brand-accent text-white rounded-lg font-semibold hover:shadow-brand-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {submittingMilestoneId === milestone.id ? 'Enregistrement...' : 'Enregistrer'}
                                                    </button>
                                                </div>

                                                {submission?.publication_url && (
                                                    <div className="mt-3 space-y-1">
                                                        <p className="text-sm text-success">
                                                            Lien déjà enregistré:{' '}
                                                            <a
                                                                href={submission.publication_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="underline hover:no-underline"
                                                            >
                                                                Voir la publication
                                                            </a>
                                                        </p>
                                                        {submission.moderation_status === 'approved' && (
                                                            <p className="text-xs text-success">Statut: validé par l'entreprise.</p>
                                                        )}
                                                        {submission.moderation_status === 'pending' && (
                                                            <p className="text-xs text-warning">Statut: en attente de validation par l'entreprise.</p>
                                                        )}
                                                        {submission.moderation_status === 'rejected' && (
                                                            <p className="text-xs text-error">
                                                                Statut: rejeté. Merci de mettre à jour votre lien.
                                                                {submission.rejection_reason ? ` Motif: ${submission.rejection_reason}` : ''}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-sm text-text-secondary">
                                    Aucune date de publication n'a encore été définie pour cette campagne.
                                </div>
                            )}
                        </div>
                    )}
                        </>
                    )}
                </div>
            </main>

            {/* Application Modal */}
            {showApplicationModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-2xl w-full p-6 md:p-8">
                        {applicationSuccess ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Icon name="CheckCircleIcon" size={40} className="text-success" />
                                </div>
                                <h3 className="text-2xl font-headline font-bold text-text-primary mb-2">
                                    Candidature envoyée !
                                </h3>
                                <p className="text-text-secondary">
                                    Votre candidature a été transmise à {campaign.company}. Vous recevrez une réponse sous 48h.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-2xl font-headline font-bold text-text-primary">
                                        Postuler à cette campagne
                                    </h3>
                                    <button
                                        onClick={() => setShowApplicationModal(false)}
                                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                                    >
                                        <Icon name="XMarkIcon" size={24} />
                                    </button>
                                </div>

                                <div className="mb-6">
                                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                                        <div className="w-12 h-12 rounded-full overflow-hidden">
                                            <AppImage src={campaign.companyLogo} alt={campaign.company} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-text-primary">{campaign.title}</p>
                                            <p className="text-sm text-text-secondary">{campaign.company}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-bold text-text-primary mb-2">
                                                Message de motivation *
                                            </label>
                                            <textarea
                                                value={applicationMessage}
                                                onChange={(e) => setApplicationMessage(e.target.value)}
                                                rows={6}
                                                placeholder="Expliquez pourquoi vous êtes le candidat idéal pour cette campagne..."
                                                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                                            />
                                            <p className="text-xs text-text-secondary mt-1">
                                                Minimum 50 caractères ({applicationMessage.length}/50)
                                            </p>
                                        </div>

                                        <div className="bg-muted/50 rounded-lg p-4">
                                            <p className="text-sm text-text-secondary mb-2">
                                                <Icon name="InformationCircleIcon" size={16} className="inline mr-1" />
                                                Votre profil sera automatiquement partagé avec l'annonceur
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowApplicationModal(false)}
                                        className="flex-1 px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleApply}
                                        disabled={isSubmitting || applicationMessage.trim().length < 50}
                                        className="flex-1 px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                <span>Envoi...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Icon name="PaperAirplaneIcon" size={20} />
                                                <span>Envoyer ma candidature</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}