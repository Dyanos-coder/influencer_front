'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Icon from '@/components/ui/AppIcon';
import Link from 'next/link';
import { adminService } from '@/services/adminService';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface DashboardStats {
    totalUsers: number;
    totalInfluencers: number;
    totalCompanies: number;
    pendingValidations: number;
    activeCampaigns: number;
    totalCampaigns: number;
    pendingComplaints: number;
    totalComplaints: number;
    complaintsAvailable: boolean;
}

interface ActivityItem {
    id: string;
    type: 'user' | 'campaign' | 'validation' | 'complaint';
    action: string;
    subject: string;
    timestamp: string;
}

const initialStats: DashboardStats = {
    totalUsers: 0,
    totalInfluencers: 0,
    totalCompanies: 0,
    pendingValidations: 0,
    activeCampaigns: 0,
    totalCampaigns: 0,
    pendingComplaints: 0,
    totalComplaints: 0,
    complaintsAvailable: false,
};

interface StatCard {
    title: string;
    value: string | number;
    icon: string;
    accentClass: string;
    note?: string;
    link?: string;
    hint?: string;
}

const formatRelativeTime = (timestamp: string) => {
    const value = new Date(timestamp).getTime();

    if (Number.isNaN(value)) {
        return 'Date inconnue';
    }

    const diffInMinutes = Math.floor((Date.now() - value) / 60000);

    if (diffInMinutes <= 0) {
        return "A l'instant";
    }

    if (diffInMinutes < 60) {
        return `Il y a ${diffInMinutes} min`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `Il y a ${diffInHours} h`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
        return `Il y a ${diffInDays} j`;
    }

    return new Date(timestamp).toLocaleDateString('fr-FR');
};

const formatDateTime = (timestamp: string | null) => {
    if (!timestamp) {
        return 'Non disponible';
    }

    const value = new Date(timestamp);
    if (Number.isNaN(value.getTime())) {
        return 'Non disponible';
    }

    return value.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats>(initialStats);
    const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

    const loadDashboardStats = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await adminService.getDashboardStats();
            const summary = data?.summary || {};
            const campaigns = data?.campaigns || {};
            const complaints = data?.complaints || {};

            setStats({
                totalUsers: Number(summary.totalUsers || 0),
                totalInfluencers: Number(summary.totalInfluencers || 0),
                totalCompanies: Number(summary.totalCompanies || 0),
                pendingValidations: Number(summary.pendingValidations || 0),
                activeCampaigns: Number(
                    summary.activeCampaigns || (Number(campaigns.open || 0) + Number(campaigns.ongoing || 0))
                ),
                totalCampaigns: Number(summary.totalCampaigns || campaigns.total || 0),
                pendingComplaints: Number(summary.pendingComplaints || complaints.pending || 0),
                totalComplaints: Number(summary.totalComplaints || complaints.total || 0),
                complaintsAvailable: Boolean(summary.complaintsAvailable ?? complaints.available ?? false),
            });

            if (Array.isArray(data?.recentActivity)) {
                const mappedActivity = data.recentActivity.map((item: any) => ({
                    id: String(item.id),
                    type: item.type === 'campaign' || item.type === 'validation' || item.type === 'complaint' ? item.type : 'user',
                    action: String(item.action || 'Activité'),
                    subject: String(item.subject || item.user || 'N/A'),
                    timestamp: String(item.timestamp || new Date().toISOString()),
                }));

                setRecentActivity(mappedActivity);
            } else {
                setRecentActivity([]);
            }

            setLastUpdatedAt(String(data?.timestamp || new Date().toISOString()));
        } catch (err: any) {
            setError(err.message || 'Erreur lors du chargement du dashboard admin');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboardStats();
    }, [loadDashboardStats]);

    const influencerShare = useMemo(
        () => (stats.totalUsers > 0 ? (stats.totalInfluencers / stats.totalUsers) * 100 : 0),
        [stats.totalUsers, stats.totalInfluencers]
    );

    const companyShare = useMemo(
        () => (stats.totalUsers > 0 ? (stats.totalCompanies / stats.totalUsers) * 100 : 0),
        [stats.totalUsers, stats.totalCompanies]
    );

    const validationShare = useMemo(
        () => (stats.totalUsers > 0 ? (stats.pendingValidations / stats.totalUsers) * 100 : 0),
        [stats.totalUsers, stats.pendingValidations]
    );

    const campaignActiveShare = useMemo(
        () => (stats.totalCampaigns > 0 ? (stats.activeCampaigns / stats.totalCampaigns) * 100 : 0),
        [stats.totalCampaigns, stats.activeCampaigns]
    );

    const complaintsPendingShare = useMemo(() => {
        if (!stats.complaintsAvailable || stats.totalComplaints <= 0) {
            return 0;
        }
        return (stats.pendingComplaints / stats.totalComplaints) * 100;
    }, [stats.complaintsAvailable, stats.totalComplaints, stats.pendingComplaints]);

    const statCards: StatCard[] = [
        {
            title: 'Utilisateurs Total',
            value: stats.totalUsers,
            icon: 'UsersIcon',
            accentClass: 'text-brand-primary bg-brand-primary/12',
            note: `${stats.totalInfluencers} influenceurs / ${stats.totalCompanies} entreprises`,
        },
        {
            title: 'Validations en Attente',
            value: stats.pendingValidations,
            icon: 'ClockIcon',
            accentClass: 'text-warning bg-warning/12',
            link: '/admin/users',
            note: `${validationShare.toFixed(1)}% des utilisateurs`,
        },
        {
            title: 'Campagnes Actives',
            value: stats.activeCampaigns,
            icon: 'MegaphoneIcon',
            accentClass: 'text-success bg-success/12',
            link: '/admin/campaigns',
            note: `${campaignActiveShare.toFixed(1)}% des campagnes`,
        },
        {
            title: 'Plaintes en Attente',
            value: stats.complaintsAvailable ? stats.pendingComplaints : '-',
            icon: 'ExclamationTriangleIcon',
            accentClass: 'text-error bg-error/12',
            link: stats.complaintsAvailable ? '/admin/complaints' : undefined,
            hint: stats.complaintsAvailable ? undefined : 'Module plaintes indisponible en base',
            note: stats.complaintsAvailable
                ? `${complaintsPendingShare.toFixed(1)}% des plaintes`
                : undefined,
        },
    ];

    const quickActions = [
        {
            title: 'Gérer les utilisateurs',
            description: 'Valider, suspendre et contrôler les profils.',
            href: '/admin/users',
            icon: 'UsersIcon',
            accent: 'text-brand-primary',
        },
        {
            title: 'Superviser les campagnes',
            description: 'Suivre l’activité et la qualité des campagnes.',
            href: '/admin/campaigns',
            icon: 'MegaphoneIcon',
            accent: 'text-brand-accent',
        },
        {
            title: 'Traiter les plaintes',
            description: stats.complaintsAvailable
                ? 'Analyser les signalements en attente.'
                : 'Activez le module plaintes côté base de données.',
            href: stats.complaintsAvailable ? '/admin/complaints' : undefined,
            icon: 'ExclamationTriangleIcon',
            accent: 'text-error',
        },
        {
            title: 'Profil admin',
            description: 'Modifier votre email et votre mot de passe.',
            href: '/admin/profile',
            icon: 'UserCircleIcon',
            accent: 'text-brand-primary',
        },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div className="space-y-3">
                    <Badge variant="outline" className="w-fit">Pilotage global de la plateforme</Badge>
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                            Dashboard Admin
                        </h1>
                        <p className="text-text-secondary">
                            Données en direct depuis la base, avec suivi opérationnel centralisé.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary bg-muted px-3 py-2 rounded-lg border border-border">
                        Mise à jour: {formatDateTime(lastUpdatedAt)}
                    </span>
                    <Button onClick={loadDashboardStats} variant="outline" size="md">
                        <Icon name="ArrowPathIcon" size={18} />
                        Actualiser
                    </Button>
                </div>
            </div>

            {error && (
                <div className="bg-error/10 border border-error/20 rounded-xl p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Icon name="ExclamationTriangleIcon" size={22} className="text-error" />
                        <div>
                            <p className="font-semibold text-error">Erreur de chargement</p>
                            <p className="text-sm text-text-secondary">{error}</p>
                        </div>
                    </div>
                    <button
                        onClick={loadDashboardStats}
                        className="px-4 py-2 bg-error text-white rounded-lg font-medium hover:shadow-md transition-all"
                    >
                        Reessayer
                    </button>
                </div>
            )}

            {loading ? (
                <div className="bg-card rounded-xl shadow-warm-md p-12 text-center">
                    <div className="animate-spin mx-auto mb-4 w-12 h-12 border-4 border-brand-accent border-t-transparent rounded-full"></div>
                    <p className="text-text-secondary font-medium">Chargement des statistiques...</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statCards.map((stat) => (
                            <Card key={stat.title} className="hover:shadow-warm-lg transition-all duration-300 border-border/80">
                                <CardContent className="pt-6 pb-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={cn('p-3 rounded-lg', stat.accentClass)}>
                                            <Icon name={stat.icon} size={24} />
                                        </div>
                                    </div>

                                    <p className="text-text-secondary text-sm mb-1">{stat.title}</p>
                                    <p className="text-3xl font-headline font-bold text-text-primary mb-1">{stat.value}</p>

                                    {stat.note && (
                                        <p className="text-xs text-text-secondary">{stat.note}</p>
                                    )}

                                    {stat.link && (
                                        <Link href={stat.link} className="inline-flex mt-3 text-sm text-brand-accent hover:underline font-medium">
                                            Voir tout →
                                        </Link>
                                    )}

                                    {stat.hint && (
                                        <p className="text-xs text-text-tertiary mt-3">{stat.hint}</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <Card className="lg:col-span-2 border-border/80">
                            <CardHeader>
                                <CardTitle className="text-xl">Activité récente</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {recentActivity.length === 0 ? (
                                    <div className="p-6 rounded-lg bg-muted text-text-secondary text-sm">
                                        Aucune activité récente disponible.
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {recentActivity.map((activity) => (
                                            <div
                                                key={activity.id}
                                                className="flex items-start gap-4 p-4 bg-muted rounded-lg hover:bg-muted/70 transition-colors"
                                            >
                                                <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center flex-shrink-0">
                                                    <Icon
                                                        name={
                                                            activity.type === 'user' ? 'UserIcon' :
                                                                activity.type === 'complaint' ? 'ExclamationTriangleIcon' :
                                                                    activity.type === 'campaign' ? 'MegaphoneIcon' : 'CheckCircleIcon'
                                                        }
                                                        size={20}
                                                        className="text-brand-accent"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-text-primary">{activity.action}</p>
                                                    <p className="text-sm text-text-secondary truncate">{activity.subject}</p>
                                                </div>
                                                <span className="text-xs text-text-secondary shrink-0">{formatRelativeTime(activity.timestamp)}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <div className="space-y-6">
                            <Card className="border-border/80">
                                <CardHeader>
                                    <CardTitle className="text-lg">Santé opérationnelle</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-text-secondary">Validations en attente</span>
                                            <span className="font-semibold text-text-primary">{validationShare.toFixed(1)}%</span>
                                        </div>
                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-warning" style={{ width: `${validationShare}%` }}></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-text-secondary">Campagnes actives</span>
                                            <span className="font-semibold text-text-primary">{campaignActiveShare.toFixed(1)}%</span>
                                        </div>
                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-success" style={{ width: `${campaignActiveShare}%` }}></div>
                                        </div>
                                    </div>

                                    {stats.complaintsAvailable && (
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-text-secondary">Plaintes en attente</span>
                                                <span className="font-semibold text-text-primary">{complaintsPendingShare.toFixed(1)}%</span>
                                            </div>
                                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                                <div className="h-full bg-error" style={{ width: `${complaintsPendingShare}%` }}></div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="border-border/80">
                                <CardHeader>
                                    <CardTitle className="text-lg">Répartition utilisateurs</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-text-secondary">Influenceurs</span>
                                            <span className="font-semibold text-text-primary">{stats.totalInfluencers}</span>
                                        </div>
                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-brand-accent" style={{ width: `${influencerShare}%` }}></div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-text-secondary">Entreprises</span>
                                            <span className="font-semibold text-text-primary">{stats.totalCompanies}</span>
                                        </div>
                                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full bg-brand-primary" style={{ width: `${companyShare}%` }}></div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-border/80">
                                <CardHeader>
                                    <CardTitle className="text-lg">Actions rapides</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {quickActions.map((action) => (
                                        action.href ? (
                                            <Link
                                                key={action.title}
                                                href={action.href}
                                                className="block p-3 rounded-lg border border-border hover:bg-muted transition-colors"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <Icon name={action.icon} size={18} className={cn('mt-0.5', action.accent)} />
                                                    <div>
                                                        <p className="font-semibold text-text-primary text-sm">{action.title}</p>
                                                        <p className="text-xs text-text-secondary mt-1">{action.description}</p>
                                                    </div>
                                                </div>
                                            </Link>
                                        ) : (
                                            <div key={action.title} className="p-3 rounded-lg border border-border bg-muted/60">
                                                <div className="flex items-start gap-3">
                                                    <Icon name={action.icon} size={18} className={cn('mt-0.5', action.accent)} />
                                                    <div>
                                                        <p className="font-semibold text-text-primary text-sm">{action.title}</p>
                                                        <p className="text-xs text-text-secondary mt-1">{action.description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}