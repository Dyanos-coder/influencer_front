'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { adminService } from '@/services/adminService';

interface Complaint {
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
    reason: string;
    details: string;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
    campaign_title?: string;
}

export default function ComplaintsManagement() {
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchComplaints = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await adminService.getAllComplaints();
                const normalized: Complaint[] = (data.complaints || []).map((item: any) => ({
                    id: String(item.id),
                    company_id: Number(item.company_id),
                    company_name: item.company_name || 'Entreprise',
                    company_email: item.company_email || null,
                    company_website: item.company_website || null,
                    company_description: item.company_description || null,
                    company_avatar: item.company_avatar || null,
                    influencer_id: Number(item.influencer_id),
                    influencer_name: item.influencer_name || 'Influenceur',
                    influencer_email: item.influencer_email || null,
                    influencer_bio: item.influencer_bio || null,
                    influencer_categories: item.influencer_categories || null,
                    influencer_avatar: item.influencer_avatar || null,
                    reason: item.reason || 'Non spécifié',
                    details: item.details || '',
                    status: (item.status || 'pending') as Complaint['status'],
                    created_at: item.created_at || new Date().toISOString(),
                    campaign_title: item.campaign_title || 'Campagne'
                }));
                setComplaints(normalized);
            } catch (e: any) {
                setError(e.message || 'Erreur lors du chargement des plaintes');
            } finally {
                setLoading(false);
            }
        };

        fetchComplaints();
    }, []);

    const filteredComplaints = complaints.filter((complaint) =>
        statusFilter === 'all' || complaint.status === statusFilter
    );

    const getStatusBadge = (status: Complaint['status']) => {
        switch (status) {
            case 'pending':
                return <span className="px-3 py-1 bg-warning/10 text-warning border border-warning rounded-full text-xs font-bold">En attente</span>;
            case 'approved':
                return <span className="px-3 py-1 bg-error/10 text-error border border-error rounded-full text-xs font-bold">Validée</span>;
            case 'rejected':
                return <span className="px-3 py-1 bg-success/10 text-success border border-success rounded-full text-xs font-bold">Rejetée</span>;
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                    Gestion des Plaintes
                </h1>
                <p className="text-text-secondary">
                    Examiner et traiter les plaintes soumises par les entreprises
                </p>
            </div>

            {/* Filters */}
            <div className="bg-card rounded-xl shadow-warm-md p-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    {['all', 'pending', 'approved', 'rejected'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status as any)}
                            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${statusFilter === status
                                    ? 'bg-brand-accent text-white shadow-brand-md'
                                    : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                                }`}
                        >
                            {status === 'all' ? `Toutes (${complaints.length})` :
                                status === 'pending' ? `En attente (${complaints.filter(c => c.status === 'pending').length})` :
                                    status === 'approved' ? `Validées (${complaints.filter(c => c.status === 'approved').length})` :
                                        `Rejetées (${complaints.filter(c => c.status === 'rejected').length})`}
                        </button>
                    ))}
                </div>
            </div>

            {loading && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <p className="text-text-secondary">Chargement des plaintes...</p>
                </div>
            )}

            {error && !loading && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <p className="text-error">{error}</p>
                </div>
            )}

            {/* Complaints List */}
            {!loading && !error && <div className="space-y-4">
                {filteredComplaints.map((complaint) => (
                    <div
                        key={complaint.id}
                        className="bg-card rounded-xl shadow-warm-md p-6 hover:shadow-warm-lg transition-shadow"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Icon name="ExclamationTriangleIcon" size={24} className="text-error" />
                                <h3 className="text-lg font-headline font-bold text-text-primary">
                                    Plainte #{complaint.id}
                                </h3>
                            </div>
                            {getStatusBadge(complaint.status)}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                            {/* Company */}
                            <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-xs text-text-secondary mb-2 font-semibold">ENTREPRISE PLAIGNANTE</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                                        <AppImage
                                            src={complaint.company_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(complaint.company_name)}&background=0D8ABC&color=fff`}
                                            alt={complaint.company_name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="font-semibold text-text-primary">{complaint.company_name}</p>
                                        <p className="text-sm text-text-secondary">{complaint.company_email || 'Email indisponible'}</p>
                                        {complaint.company_website && (
                                            <a
                                                href={complaint.company_website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs text-brand-accent hover:underline break-all"
                                            >
                                                {complaint.company_website}
                                            </a>
                                        )}
                                        <p className="text-sm text-text-secondary">ID: {complaint.company_id}</p>
                                    </div>
                                </div>
                                {complaint.company_description && (
                                    <p className="text-xs text-text-secondary mt-2 line-clamp-2">{complaint.company_description}</p>
                                )}
                            </div>

                            {/* Influencer */}
                            <div className="bg-muted/50 rounded-lg p-4">
                                <p className="text-xs text-text-secondary mb-2 font-semibold">INFLUENCEUR SIGNALÉ</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                                        <AppImage
                                            src={complaint.influencer_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(complaint.influencer_name)}&background=FF6B35&color=fff`}
                                            alt={complaint.influencer_name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="font-semibold text-text-primary">{complaint.influencer_name}</p>
                                        <p className="text-sm text-text-secondary">{complaint.influencer_email || 'Email indisponible'}</p>
                                        {complaint.influencer_categories && (
                                            <p className="text-xs text-text-secondary">Niche: {complaint.influencer_categories}</p>
                                        )}
                                        <p className="text-sm text-text-secondary">ID: {complaint.influencer_id}</p>
                                    </div>
                                </div>
                                {complaint.influencer_bio && (
                                    <p className="text-xs text-text-secondary mt-2 line-clamp-2">{complaint.influencer_bio}</p>
                                )}
                            </div>
                        </div>

                        {/* Campaign */}
                        <div className="mb-4">
                            <p className="text-sm text-text-secondary mb-1">
                                <span className="font-semibold">Campagne concernée:</span> {complaint.campaign_title || 'Campagne'}
                            </p>
                            <p className="text-sm text-text-secondary">
                                <span className="font-semibold">Raison:</span> {complaint.reason}
                            </p>
                        </div>

                        {/* Details */}
                        <div className="bg-muted/30 rounded-lg p-4 mb-4">
                            <p className="text-sm text-text-secondary italic">"{complaint.details}"</p>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-border">
                            <p className="text-xs text-text-secondary flex items-center gap-1">
                                <Icon name="CalendarIcon" size={14} />
                                Créée le {new Date(complaint.created_at).toLocaleDateString('fr-FR')} à {new Date(complaint.created_at).toLocaleTimeString('fr-FR')}
                            </p>

                            <Link
                                href={`/admin/complaints/${complaint.id}`}
                                className="px-4 py-2 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all flex items-center gap-2"
                            >
                                <Icon name="EyeIcon" size={18} />
                                <span>Examiner en détail</span>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>}

            {/* Empty State */}
            {!loading && !error && filteredComplaints.length === 0 && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="InboxIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Aucune plainte
                    </h3>
                    <p className="text-text-secondary">
                        Aucune plainte dans cette catégorie.
                    </p>
                </div>
            )}
        </div>
    );
}