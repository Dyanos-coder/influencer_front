'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { campaignService } from '@/services/campaignService';

interface Application {
    id: string;
    influencer_id: string;
    influencer_name: string;
    influencer_avatar: string;
    influencer_followers: number;
    influencer_engagement: number;
    campaign_id: string;
    campaign_title: string;
    status: 'pending' | 'accepted' | 'rejected';
    message: string;
    applied_at: string;
}

export default function AllApplications() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'pending' | 'accepted'>('all');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingAction, setPendingAction] = useState<{
        applicationId: string;
        status: 'accepted' | 'rejected';
        influencerName: string;
    } | null>(null);

    useEffect(() => {
        loadApplications();
    }, []);

    const loadApplications = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await campaignService.getAllCompanyApplications();
            setApplications(data);
        } catch (err) {
            console.error('Error loading applications:', err);
            setError('Impossible de charger les candidatures');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (applicationId: string, status: 'accepted' | 'rejected', influencerName: string) => {
        // Afficher le modal de confirmation
        setPendingAction({ applicationId, status, influencerName });
        setShowConfirmModal(true);
    };

    const confirmAction = async () => {
        if (!pendingAction) return;

        const { applicationId, status, influencerName } = pendingAction;

        try {
            await campaignService.updateApplicationStatus(applicationId, status);
            // Recharger les candidatures
            await loadApplications();
            
            // Afficher un message de succès
            const successMessage = status === 'accepted'
                ? `✅ Candidature acceptée ! Un message a été envoyé à ${influencerName}.`
                : `Candidature refusée. Un message a été envoyé à ${influencerName}.`;
            alert(successMessage);
        } catch (err) {
            console.error('Error updating application:', err);
            alert('Erreur lors de la mise à jour de la candidature');
        } finally {
            setShowConfirmModal(false);
            setPendingAction(null);
        }
    };

    const cancelAction = () => {
        setShowConfirmModal(false);
        setPendingAction(null);
    };

    const getStatusColor = (status: Application['status']) => {
        switch (status) {
            case 'accepted': return 'bg-success/10 text-success border-success';
            case 'rejected': return 'bg-error/10 text-error border-error';
            case 'pending': return 'bg-warning/10 text-warning border-warning';
        }
    };

    const getStatusLabel = (status: Application['status']) => {
        switch (status) {
            case 'accepted': return 'Acceptée';
            case 'rejected': return 'Refusée';
            case 'pending': return 'En attente';
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const filteredApplications = applications.filter(app => {
        if (filter === 'all') return true;
        return app.status === filter;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-headline font-bold text-text-primary">Candidatures Reçues</h2>
                <p className="text-text-secondary">Gérez toutes les candidatures de vos influenceurs</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <button 
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                        filter === 'all' 
                            ? 'bg-brand-accent text-white' 
                            : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                    }`}
                >
                    Toutes ({applications.length})
                </button>
                <button 
                    onClick={() => setFilter('pending')}
                    className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                        filter === 'pending' 
                            ? 'bg-brand-accent text-white' 
                            : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                    }`}
                >
                    En attente ({applications.filter(a => a.status === 'pending').length})
                </button>
                <button 
                    onClick={() => setFilter('accepted')}
                    className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                        filter === 'accepted' 
                            ? 'bg-brand-accent text-white' 
                            : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                    }`}
                >
                    Acceptées ({applications.filter(a => a.status === 'accepted').length})
                </button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <div className="animate-spin mx-auto w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full mb-4"></div>
                    <p className="text-text-secondary">Chargement des candidatures...</p>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="ExclamationTriangleIcon" size={64} variant="outline" className="text-error mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Erreur
                    </h3>
                    <p className="text-text-secondary mb-4">{error}</p>
                    <button 
                        onClick={loadApplications}
                        className="px-4 py-2 bg-brand-accent text-white rounded-lg font-medium hover:shadow-warm-md transition-all"
                    >
                        Réessayer
                    </button>
                </div>
            )}

            {/* Applications List */}
            {!loading && !error && (
                <div className="space-y-4">
                    {filteredApplications.map((application) => (
                        <div
                            key={application.id}
                            className="bg-card rounded-xl shadow-warm-md p-6 hover:shadow-warm-lg transition-shadow"
                        >
                            <div className="flex flex-col md:flex-row md:items-start gap-6">
                                {/* Influencer Info */}
                                <div className="flex items-start gap-4 flex-1">
                                    <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-muted">
                                        {application.influencer_avatar ? (
                                            <AppImage
                                                src={application.influencer_avatar}
                                                alt={application.influencer_name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Icon name="UserIcon" size={32} className="text-text-secondary" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h3 className="font-headline font-bold text-text-primary text-lg">
                                                    {application.influencer_name || 'Influenceur'}
                                                </h3>
                                                <p className="text-sm text-text-secondary mb-2">
                                                    Candidature pour: <span className="font-semibold">{application.campaign_title}</span>
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(application.status)}`}>
                                                {getStatusLabel(application.status)}
                                            </span>
                                        </div>

                                        {/* Metrics */}
                                        <div className="flex items-center gap-4 mb-3">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Icon name="UsersIcon" size={16} className="text-brand-primary" />
                                                <span className="font-semibold text-text-primary">{formatNumber(application.influencer_followers || 0)}</span>
                                                <span className="text-text-secondary">abonnés</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <Icon name="ChartBarIcon" size={16} className="text-brand-accent" />
                                                <span className="font-semibold text-text-primary">{(application.influencer_engagement || 0).toFixed(1)}%</span>
                                                <span className="text-text-secondary">engagement</span>
                                            </div>
                                        </div>

                                        {/* Application Message */}
                                        {application.message && (
                                            <div className="bg-muted/50 rounded-lg p-4 mb-4">
                                                <p className="text-sm text-text-secondary italic line-clamp-3">
                                                    "{application.message}"
                                                </p>
                                            </div>
                                        )}

                                        {/* Date */}
                                        <p className="text-xs text-text-secondary flex items-center gap-1">
                                            <Icon name="CalendarIcon" size={14} />
                                            Candidature reçue le {new Date(application.applied_at).toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex md:flex-col gap-2">
                                    <Link
                                        href={`/influencer/${application.influencer_id}`}
                                        className="flex-1 md:flex-none px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors text-sm font-medium text-center flex items-center justify-center gap-2"
                                    >
                                        <Icon name="UserIcon" size={16} />
                                        <span>Voir profil</span>
                                    </Link>

                                    {application.status === 'pending' && (
                                        <>
                                            <button 
                                                onClick={() => handleUpdateStatus(application.id, 'accepted', application.influencer_name)}
                                                className="flex-1 md:flex-none px-4 py-2 bg-success text-white rounded-lg font-bold hover:shadow-warm-md transition-all text-sm flex items-center justify-center gap-2"
                                            >
                                                <Icon name="CheckIcon" size={16} />
                                                <span>Accepter</span>
                                            </button>
                                            <button 
                                                onClick={() => handleUpdateStatus(application.id, 'rejected', application.influencer_name)}
                                                className="flex-1 md:flex-none px-4 py-2 bg-error text-white rounded-lg font-bold hover:shadow-warm-md transition-all text-sm flex items-center justify-center gap-2"
                                            >
                                                <Icon name="XMarkIcon" size={16} />
                                                <span>Refuser</span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && filteredApplications.length === 0 && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="InboxIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        {filter === 'all' ? 'Aucune candidature' : `Aucune candidature ${filter === 'pending' ? 'en attente' : 'acceptée'}`}
                    </h3>
                    <p className="text-text-secondary">
                        {filter === 'all' 
                            ? 'Les candidatures des influenceurs apparaîtront ici.' 
                            : 'Essayez de changer de filtre pour voir d\'autres candidatures.'
                        }
                    </p>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmModal && pendingAction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden transform transition-all">
                        {/* Header */}
                        <div className={`p-6 ${pendingAction.status === 'accepted' ? 'bg-success/10' : 'bg-error/10'}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-full ${pendingAction.status === 'accepted' ? 'bg-success' : 'bg-error'} flex items-center justify-center`}>
                                    <Icon 
                                        name={pendingAction.status === 'accepted' ? 'CheckIcon' : 'XMarkIcon'} 
                                        size={24} 
                                        className="text-white"
                                    />
                                </div>
                                <h3 className="text-xl font-headline font-bold text-text-primary">
                                    {pendingAction.status === 'accepted' ? 'Accepter la candidature' : 'Refuser la candidature'}
                                </h3>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-6">
                            <p className="text-text-secondary text-base leading-relaxed">
                                {pendingAction.status === 'accepted' 
                                    ? `Êtes-vous sûr de vouloir accepter la candidature de ${pendingAction.influencerName} ? Un message de confirmation lui sera automatiquement envoyé.`
                                    : `Êtes-vous sûr de vouloir refuser la candidature de ${pendingAction.influencerName} ? Un message de refus lui sera automatiquement envoyé.`
                                }
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-background flex gap-3 justify-end">
                            <button
                                onClick={cancelAction}
                                className="px-5 py-2.5 bg-background-dark text-text-primary rounded-lg font-semibold hover:shadow-warm-md transition-all"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmAction}
                                className={`px-5 py-2.5 ${pendingAction.status === 'accepted' ? 'bg-success hover:bg-success/90' : 'bg-error hover:bg-error/90'} text-white rounded-lg font-semibold hover:shadow-warm-md transition-all`}
                            >
                                {pendingAction.status === 'accepted' ? 'Accepter' : 'Refuser'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}