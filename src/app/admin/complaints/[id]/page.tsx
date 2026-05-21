'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { adminService } from '@/services/adminService';

type ComplaintStatus = 'pending' | 'approved' | 'rejected';

type Complaint = {
    id: string;
    company_id: number;
    company_name: string;
    company_email?: string | null;
    company_website?: string | null;
    company_description?: string | null;
    company_avatar?: string | null;
    influencer_id: number;
    influencer_name: string;
    influencer_email?: string | null;
    influencer_bio?: string | null;
    influencer_categories?: string | null;
    influencer_avatar?: string | null;
    campaign_id: number;
    campaign_title?: string;
    reason: string;
    details: string;
    status: ComplaintStatus;
    created_at: string;
};

type ComplaintMessage = {
    id: string;
    sender_id: number;
    receiver_id: number;
    message: string;
    created_at: string;
    sender_name: string;
    sender_type: 'company' | 'influencer' | string;
};

export default function ComplaintDetailPage() {
    const router = useRouter();
    const params = useParams();
    const complaintId = String(params.id || '');

    const [activeTab, setActiveTab] = useState<'overview' | 'messages' | 'audio'>('overview');
    const [showDecisionModal, setShowDecisionModal] = useState(false);
    const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
    const [decisionNotes, setDecisionNotes] = useState('');
    const [decisionLoading, setDecisionLoading] = useState(false);
    const [decisionError, setDecisionError] = useState<string | null>(null);
    const [suspensionPreset, setSuspensionPreset] = useState<'1h' | '12h' | '24h' | '48h' | 'customDays'>('24h');
    const [customSuspensionDays, setCustomSuspensionDays] = useState(1);

    const [complaint, setComplaint] = useState<Complaint | null>(null);
    const [messages, setMessages] = useState<ComplaintMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadComplaint = async () => {
            setLoading(true);
            setError(null);

            try {
                const complaintsData = await adminService.getAllComplaints();
                const allComplaints = Array.isArray(complaintsData.complaints) ? complaintsData.complaints : [];

                const found = allComplaints.find((item: any) => String(item.id) === complaintId);
                if (!found) {
                    setError('Plainte introuvable');
                    return;
                }

                const normalizedComplaint: Complaint = {
                    id: String(found.id),
                    company_id: Number(found.company_id),
                    company_name: found.company_name || 'Entreprise',
                    company_email: found.company_email || null,
                    company_website: found.company_website || null,
                    company_description: found.company_description || null,
                    company_avatar: found.company_avatar || null,
                    influencer_id: Number(found.influencer_id),
                    influencer_name: found.influencer_name || 'Influenceur',
                    influencer_email: found.influencer_email || null,
                    influencer_bio: found.influencer_bio || null,
                    influencer_categories: found.influencer_categories || null,
                    influencer_avatar: found.influencer_avatar || null,
                    campaign_id: Number(found.campaign_id || 0),
                    campaign_title: found.campaign_title || 'Campagne',
                    reason: found.reason || 'Non spécifié',
                    details: found.details || '',
                    status: (found.status || 'pending') as ComplaintStatus,
                    created_at: found.created_at || new Date().toISOString()
                };

                setComplaint(normalizedComplaint);

                const conversationData = await adminService.getComplaintConversation(complaintId);
                const normalizedMessages: ComplaintMessage[] = (conversationData.messages || []).map((msg: any) => ({
                    id: String(msg.id),
                    sender_id: Number(msg.sender_id),
                    receiver_id: Number(msg.receiver_id),
                    message: msg.message || '',
                    created_at: msg.created_at,
                    sender_name: msg.sender_name || 'Utilisateur',
                    sender_type: msg.sender_type || 'company'
                }));

                setMessages(normalizedMessages);
            } catch (e: any) {
                setError(e.message || 'Erreur lors du chargement');
            } finally {
                setLoading(false);
            }
        };

        if (complaintId) {
            loadComplaint();
        }
    }, [complaintId]);

    const companyAvatar = useMemo(() => {
        if (!complaint) return '';
        if (complaint.company_avatar) return complaint.company_avatar;
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(complaint.company_name)}&background=0D8ABC&color=fff`;
    }, [complaint]);

    const influencerAvatar = useMemo(() => {
        if (!complaint) return '';
        if (complaint.influencer_avatar) return complaint.influencer_avatar;
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(complaint.influencer_name)}&background=FF6B35&color=fff`;
    }, [complaint]);

    const getSuspensionHours = () => {
        if (suspensionPreset === '1h') return 1;
        if (suspensionPreset === '12h') return 12;
        if (suspensionPreset === '24h') return 24;
        if (suspensionPreset === '48h') return 48;
        return Math.max(1, Number(customSuspensionDays || 1)) * 24;
    };

    const handleSubmitDecision = async () => {
        if (!decision || !decisionNotes.trim()) {
            alert('Veuillez remplir tous les champs');
            return;
        }

        const suspensionHours = decision === 'approve' ? getSuspensionHours() : undefined;

        if (decision === 'approve' && (!suspensionHours || suspensionHours <= 0)) {
            alert('Veuillez choisir une durée de suspension valide');
            return;
        }

        try {
            setDecisionLoading(true);
            setDecisionError(null);

            const response = await adminService.decideComplaint(complaintId, {
                decision: decision === 'approve' ? 'approved' : 'rejected',
                notes: decisionNotes.trim(),
                suspension_hours: suspensionHours
            });

            setComplaint((prev) => {
                if (!prev) return prev;
                const nextStatus = response?.complaint?.status || (decision === 'approve' ? 'approved' : 'rejected');
                return { ...prev, status: nextStatus as ComplaintStatus };
            });

            setShowDecisionModal(false);
            setDecision(null);
            setDecisionNotes('');
            alert(response?.message || 'Décision enregistrée');
            router.push('/admin/complaints');
        } catch (e: any) {
            setDecisionError(e.message || 'Erreur lors de l\'enregistrement de la décision');
        } finally {
            setDecisionLoading(false);
        }
    };

    const getStatusBadge = (status: ComplaintStatus) => {
        switch (status) {
            case 'pending':
                return <span className="px-4 py-2 bg-warning/10 text-warning border border-warning rounded-full text-sm font-bold">En attente de décision</span>;
            case 'approved':
                return <span className="px-4 py-2 bg-error/10 text-error border border-error rounded-full text-sm font-bold">Validée</span>;
            case 'rejected':
                return <span className="px-4 py-2 bg-success/10 text-success border border-success rounded-full text-sm font-bold">Rejetée</span>;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <main className="pt-20 pb-12 px-4 lg:px-8">
                    <div className="max-w-7xl mx-auto text-center py-16">
                        <p className="text-text-secondary">Chargement de la plainte...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error || !complaint) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <main className="pt-20 pb-12 px-4 lg:px-8">
                    <div className="max-w-7xl mx-auto text-center py-16 bg-card rounded-xl">
                        <p className="text-error mb-4">{error || 'Plainte introuvable'}</p>
                        <button
                            onClick={() => router.push('/admin/complaints')}
                            className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold"
                        >
                            Retour aux plaintes
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors"
                    >
                        <Icon name="ArrowLeftIcon" size={20} />
                        <span className="text-sm font-medium">Retour aux plaintes</span>
                    </button>

                    <div className="bg-card rounded-xl shadow-warm-lg p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                                    Plainte #{complaint.id}
                                </h1>
                                <p className="text-text-secondary">Examen détaillé de la plainte</p>
                            </div>
                            {getStatusBadge(complaint.status)}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-muted rounded-lg p-6">
                                <p className="text-xs font-bold text-text-secondary mb-3">ENTREPRISE PLAIGNANTE</p>
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-full overflow-hidden">
                                        <AppImage src={companyAvatar} alt={complaint.company_name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-headline font-bold text-text-primary text-lg">{complaint.company_name}</h3>
                                        <p className="text-sm text-text-secondary">{complaint.company_email || 'Email indisponible'}</p>
                                        {complaint.company_website && (
                                            <a
                                                href={complaint.company_website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-sm text-brand-accent hover:underline break-all"
                                            >
                                                {complaint.company_website}
                                            </a>
                                        )}
                                        {complaint.company_description && (
                                            <p className="text-sm text-text-secondary line-clamp-2">{complaint.company_description}</p>
                                        )}
                                        <p className="text-xs text-text-secondary mt-1">ID: {complaint.company_id}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-muted rounded-lg p-6">
                                <p className="text-xs font-bold text-text-secondary mb-3">INFLUENCEUR SIGNALÉ</p>
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-full overflow-hidden">
                                        <AppImage src={influencerAvatar} alt={complaint.influencer_name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-headline font-bold text-text-primary text-lg">{complaint.influencer_name}</h3>
                                        <p className="text-sm text-text-secondary">{complaint.influencer_email || 'Email indisponible'}</p>
                                        {complaint.influencer_categories && (
                                            <p className="text-sm text-text-secondary">Niche: {complaint.influencer_categories}</p>
                                        )}
                                        {complaint.influencer_bio && (
                                            <p className="text-sm text-text-secondary line-clamp-2">{complaint.influencer_bio}</p>
                                        )}
                                        <p className="text-xs text-text-secondary mt-1">ID: {complaint.influencer_id}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-xl shadow-warm-md p-2">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'overview'
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                    }`}
                            >
                                <Icon name="DocumentTextIcon" size={20} variant={activeTab === 'overview' ? 'solid' : 'outline'} />
                                <span>Détails</span>
                            </button>

                            <button
                                onClick={() => setActiveTab('messages')}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'messages'
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                    }`}
                            >
                                <Icon name="ChatBubbleLeftRightIcon" size={20} variant={activeTab === 'messages' ? 'solid' : 'outline'} />
                                <span>Conversations</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'messages' ? 'bg-white/20' : 'bg-muted'}`}>
                                    {messages.length}
                                </span>
                            </button>

                            <button
                                onClick={() => setActiveTab('audio')}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'audio'
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                    }`}
                            >
                                <Icon name="MicrophoneIcon" size={20} variant={activeTab === 'audio' ? 'solid' : 'outline'} />
                                <span>Enregistrements Audio</span>
                            </button>
                        </div>
                    </div>

                    {activeTab === 'overview' && (
                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                            <h2 className="text-xl font-headline font-bold text-text-primary mb-4">Informations de la plainte</h2>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-bold text-text-secondary mb-1">Campagne concernée</p>
                                    <p className="text-text-primary">{complaint.campaign_title || 'Campagne'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-text-secondary mb-1">Raison de la plainte</p>
                                    <p className="text-text-primary">{complaint.reason}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-text-secondary mb-1">Description détaillée</p>
                                    <p className="text-text-secondary leading-relaxed">{complaint.details}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-text-secondary mb-1">Date de la plainte</p>
                                    <p className="text-text-primary">
                                        {new Date(complaint.created_at).toLocaleDateString('fr-FR')} à {new Date(complaint.created_at).toLocaleTimeString('fr-FR')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'messages' && (
                        <div className="bg-card rounded-xl shadow-warm-md overflow-hidden flex flex-col h-[600px]">
                            <div className="p-4 border-b border-border bg-white flex justify-between items-center">
                                <div>
                                    <h2 className="text-lg font-headline font-bold text-text-primary">Historique des conversations</h2>
                                    <p className="text-sm text-text-secondary">{complaint.company_name} ↔ {complaint.influencer_name}</p>
                                </div>
                                <div className="text-xs text-text-tertiary">{messages.length} messages</div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 bg-muted/30 space-y-6">
                                {messages.map((message, index) => {
                                    const isCompany = message.sender_type === 'company';
                                    const previous = messages[index - 1];
                                    const showAvatar = !previous || previous.sender_type !== message.sender_type;

                                    return (
                                        <div key={message.id} className={`flex gap-3 ${isCompany ? 'justify-start' : 'justify-end'}`}>
                                            {isCompany && (
                                                <div className={`w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                                                    <AppImage src={companyAvatar} alt={complaint.company_name} className="w-full h-full object-cover" />
                                                </div>
                                            )}

                                            <div className={`max-w-[70%] group ${isCompany ? 'items-start' : 'items-end'} flex flex-col`}>
                                                {showAvatar && (
                                                    <span className={`text-xs text-text-tertiary mb-1 ${isCompany ? 'ml-1' : 'mr-1'}`}>
                                                        {message.sender_name}
                                                    </span>
                                                )}

                                                <div className={`p-4 shadow-sm relative text-sm ${isCompany
                                                        ? 'bg-white text-text-primary rounded-2xl rounded-tl-none'
                                                        : 'bg-brand-accent text-white rounded-2xl rounded-tr-none'
                                                    }`}>
                                                    <p className="whitespace-pre-wrap leading-relaxed">{message.message}</p>
                                                    <div className={`text-[10px] mt-2 flex items-center justify-end gap-1 ${isCompany ? 'text-text-tertiary' : 'text-white/80'}`}>
                                                        {new Date(message.created_at).toLocaleTimeString('fr-FR', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            {!isCompany && (
                                                <div className={`w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1 ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                                                    <AppImage src={influencerAvatar} alt={complaint.influencer_name} className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'audio' && (
                        <div className="bg-card rounded-xl shadow-warm-md p-12 flex items-center justify-center h-[600px]">
                            <div className="text-center">
                                <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-6">
                                    <Icon name="ExclamationTriangleIcon" size={32} className="text-warning" />
                                </div>
                                <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                                    Fonctionnalité indisponible
                                </h3>
                                <p className="text-text-secondary mb-6 max-w-md">
                                    L'affichage des enregistrements audio sera disponible dans une prochaine mise à jour.
                                </p>
                            </div>
                        </div>
                    )}

                    {complaint.status === 'pending' && (
                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                            <h3 className="text-lg font-headline font-bold text-text-primary mb-4">Prendre une décision</h3>
                            <p className="text-text-secondary mb-6">Après avoir examiné tous les éléments, validez ou rejetez cette plainte</p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => {
                                        setDecision('reject');
                                        setDecisionError(null);
                                        setShowDecisionModal(true);
                                    }}
                                    className="flex-1 px-6 py-4 border-2 border-success text-success rounded-lg font-bold hover:bg-success/10 transition-all flex items-center justify-center gap-2"
                                >
                                    <Icon name="XMarkIcon" size={24} />
                                    <span>Rejeter la plainte</span>
                                </button>
                                <button
                                    onClick={() => {
                                        setDecision('approve');
                                        setDecisionError(null);
                                        setShowDecisionModal(true);
                                    }}
                                    className="flex-1 px-6 py-4 bg-error text-white rounded-lg font-bold hover:shadow-warm-lg transition-all flex items-center justify-center gap-2"
                                >
                                    <Icon name="CheckIcon" size={24} />
                                    <span>Valider et sanctionner l'influenceur</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {showDecisionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-2xl w-full p-6">
                        <h3 className="text-2xl font-headline font-bold text-text-primary mb-4">Confirmer la décision</h3>

                        <div className="mb-6">
                            <p className="text-text-secondary mb-4">
                                {decision === 'approve'
                                    ? 'Vous êtes sur le point de VALIDER cette plainte. L\'influenceur recevra une sanction.'
                                    : 'Vous êtes sur le point de REJETER cette plainte. Aucune action ne sera prise.'}
                            </p>

                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">Notes administratives *</label>
                                <textarea
                                    value={decisionNotes}
                                    onChange={(e) => setDecisionNotes(e.target.value)}
                                    rows={6}
                                    placeholder="Expliquez votre décision et les raisons..."
                                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                                />
                            </div>

                            {decision === 'approve' && (
                                <div className="mt-4">
                                    <label className="block text-sm font-bold text-text-primary mb-2">Durée de suspension *</label>
                                    <select
                                        value={suspensionPreset}
                                        onChange={(e) => setSuspensionPreset(e.target.value as '1h' | '12h' | '24h' | '48h' | 'customDays')}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                    >
                                        <option value="1h">1 heure</option>
                                        <option value="12h">12 heures</option>
                                        <option value="24h">1 jour</option>
                                        <option value="48h">2 jours</option>
                                        <option value="customDays">Personnalisé (nombre de jours)</option>
                                    </select>

                                    {suspensionPreset === 'customDays' && (
                                        <div className="mt-3">
                                            <label className="block text-xs font-semibold text-text-secondary mb-1">Nombre de jours</label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={customSuspensionDays}
                                                onChange={(e) => setCustomSuspensionDays(Number(e.target.value || 1))}
                                                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {decisionError && (
                                <p className="text-sm text-error mt-3">{decisionError}</p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDecisionModal(false);
                                    setDecision(null);
                                    setDecisionNotes('');
                                    setDecisionError(null);
                                    setSuspensionPreset('24h');
                                    setCustomSuspensionDays(1);
                                }}
                                className="flex-1 px-6 py-3 border border-border rounded-lg hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmitDecision}
                                disabled={
                                    decisionLoading ||
                                    !decisionNotes.trim() ||
                                    (decision === 'approve' && suspensionPreset === 'customDays' && Number(customSuspensionDays || 0) <= 0)
                                }
                                className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all disabled:opacity-50 ${decision === 'approve'
                                    ? 'bg-error text-white hover:shadow-warm-md'
                                    : 'bg-success text-white hover:shadow-warm-md'
                                    }`}
                            >
                                {decisionLoading ? 'Enregistrement...' : 'Confirmer la décision'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}