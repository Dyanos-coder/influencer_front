'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { adminService } from '@/services/adminService';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

type UserFilter = 'all' | 'influencer' | 'company';
type StatusFilter = 'all' | 'pending' | 'submitted' | 'validated' | 'suspended';

interface User {
    id: string | number;
    name: string;
    email: string;
    type: 'influencer' | 'company';
    status: 'pending' | 'validated' | 'suspended';
    verification_status?: string;
    avatar: string | null;
    joinedDate: string;
    followers?: number;
    campaigns?: number;
    bio?: string;
    categories?: string;
    social_links?: unknown;
    id_document?: string | null;
    ifu_document?: string | null;
    ifu_number?: string;
    website?: string;
    ifuNumber?: string;
    idCardNumber?: string;
    documents?: {
        type: 'ifu' | 'id_card';
        url: string;
        verified: boolean;
    }[];
}

const statusFilters: Array<{ value: StatusFilter; label: string }> = [
    { value: 'all', label: 'Tous' },
    { value: 'pending', label: 'En attente' },
    { value: 'submitted', label: 'Soumis verification' },
    { value: 'validated', label: 'Valides' },
    { value: 'suspended', label: 'Suspendus' },
];

const formatDateLabel = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
        return 'Date inconnue';
    }

    return date.toLocaleDateString('fr-FR');
};

const formatDateTime = (dateValue: string | null) => {
    if (!dateValue) {
        return 'Non disponible';
    }

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
        return 'Non disponible';
    }

    return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function UserManagement() {
    const [filter, setFilter] = useState<UserFilter>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuspendModal, setShowSuspendModal] = useState(false);
    const [showValidationModal, setShowValidationModal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [suspendReason, setSuspendReason] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await adminService.getAllUsers();
            const payload = data as User[] | { users?: User[] };
            const normalizedUsers = Array.isArray(payload)
                ? payload
                : Array.isArray(payload.users)
                    ? payload.users
                    : [];

            setUsers(normalizedUsers);
            setLastUpdatedAt(new Date().toISOString());
        } catch (err: any) {
            setError(err.message || 'Erreur lors du chargement des utilisateurs');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const filteredUsers = useMemo(
        () =>
            users.filter((user) => {
                const matchesType = filter === 'all' || user.type === filter;
                const matchesStatus =
                    statusFilter === 'all' ||
                    (statusFilter === 'submitted' && user.verification_status === 'submitted') ||
                    (statusFilter === 'pending' && (user.verification_status === 'pending' || user.status === 'pending')) ||
                    (statusFilter === 'validated' && (user.verification_status === 'verified' || user.status === 'validated')) ||
                    (statusFilter === 'suspended' && user.status === 'suspended');
                const matchesSearch =
                    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    user.email.toLowerCase().includes(searchQuery.toLowerCase());

                return matchesType && matchesStatus && matchesSearch;
            }),
        [users, filter, statusFilter, searchQuery]
    );

    const pendingSubmissionCount = useMemo(
        () => users.filter((user) => user.verification_status === 'submitted').length,
        [users]
    );

    const validatedCount = useMemo(
        () => users.filter((user) => user.verification_status === 'verified' || user.status === 'validated').length,
        [users]
    );

    const suspendedCount = useMemo(
        () => users.filter((user) => user.status === 'suspended').length,
        [users]
    );

    const influencerCount = useMemo(
        () => users.filter((user) => user.type === 'influencer').length,
        [users]
    );

    const handleOpenValidation = (user: User) => {
        setSelectedUser(user);
        setShowValidationModal(true);
    };

    const confirmValidation = async () => {
        if (!selectedUser) return;

        try {
            await adminService.updateUserStatus(selectedUser.id, 'verified');
            alert(`Compte ${selectedUser.name} valide avec succes apres verification des documents.`);
            setShowValidationModal(false);
            setSelectedUser(null);
            await loadUsers();
        } catch (err: any) {
            alert(`Erreur: ${err.message}`);
        }
    };

    const handleSuspend = (user: User) => {
        setSelectedUser(user);
        setShowSuspendModal(true);
    };

    const confirmSuspend = async () => {
        if (!suspendReason.trim()) {
            alert('Veuillez indiquer une raison.');
            return;
        }
        if (!selectedUser) return;

        try {
            await adminService.suspendUser(selectedUser.id, suspendReason);
            alert(`Compte ${selectedUser.name} suspendu. Raison: ${suspendReason}`);
            setShowSuspendModal(false);
            setSuspendReason('');
            setSelectedUser(null);
            await loadUsers();
        } catch (err: any) {
            alert(`Erreur: ${err.message}`);
        }
    };

    const handleUnsuspend = async (userId: string | number) => {
        try {
            await adminService.unsuspendUser(userId);
            alert('Suspension retiree avec succes.');
            await loadUsers();
        } catch (err: any) {
            alert(`Erreur: ${err.message}`);
        }
    };

    const getStatusBadge = (user: User) => {
        if (user.verification_status === 'submitted') {
            return (
                <Badge variant="secondary" className="w-fit">
                    <Icon name="DocumentTextIcon" size={12} />
                    Soumis
                </Badge>
            );
        }

        if (user.status === 'suspended') {
            return (
                <Badge className="w-fit bg-error/15 text-error border border-error/30">
                    Suspendu
                </Badge>
            );
        }

        if (user.verification_status === 'verified' || user.status === 'validated') {
            return <Badge variant="success" className="w-fit">Valide</Badge>;
        }

        return <Badge variant="warning" className="w-fit">En attente</Badge>;
    };

    const openImageModal = (imageUrl: string) => {
        setSelectedImage(imageUrl);
        setShowImageModal(true);
    };

    const hasRequiredDocument = (user: User) => {
        if (user.type === 'influencer') {
            return Boolean(user.id_document);
        }
        return Boolean(user.ifu_document);
    };

    const statCards = [
        {
            title: 'Utilisateurs total',
            value: users.length,
            icon: 'UsersIcon',
            note: `${influencerCount} influenceurs`,
            accentClass: 'text-brand-primary bg-brand-primary/12',
        },
        {
            title: 'Soumis verification',
            value: pendingSubmissionCount,
            icon: 'DocumentTextIcon',
            note: 'En attente de revue',
            accentClass: 'text-warning bg-warning/12',
        },
        {
            title: 'Comptes valides',
            value: validatedCount,
            icon: 'CheckBadgeIcon',
            note: 'Eligibles aux operations',
            accentClass: 'text-success bg-success/12',
        },
        {
            title: 'Comptes suspendus',
            value: suspendedCount,
            icon: 'ExclamationTriangleIcon',
            note: 'Sous restriction',
            accentClass: 'text-error bg-error/12',
        },
    ];

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto">
                <div className="bg-card rounded-2xl shadow-warm-md p-12 text-center">
                    <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-text-secondary font-medium">Chargement des utilisateurs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div className="space-y-3">
                    <Badge variant="outline" className="w-fit">Moderation et controle des comptes</Badge>
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                            Gestion des utilisateurs
                        </h1>
                        <p className="text-text-secondary">
                            Validation documentaire, supervision des profils et actions administratives.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary bg-muted px-3 py-2 rounded-lg border border-border">
                        Mise a jour: {formatDateTime(lastUpdatedAt)}
                    </span>
                    <Button onClick={loadUsers} variant="outline" size="md">
                        <Icon name="ArrowPathIcon" size={18} />
                        Actualiser
                    </Button>
                </div>
            </div>

            {error && (
                <div className="bg-error/10 border border-error/30 text-error px-6 py-4 rounded-lg flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Icon name="ExclamationTriangleIcon" size={24} />
                        <div>
                            <p className="font-bold">Erreur de chargement</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    </div>
                    <Button onClick={loadUsers} className="bg-error hover:bg-error/90 text-white">
                        Reessayer
                    </Button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {statCards.map((card) => (
                    <Card key={card.title} className="border-border/80 hover:shadow-warm-lg transition-all duration-300">
                        <CardContent className="pt-6 pb-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center', card.accentClass)}>
                                    <Icon name={card.icon} size={22} />
                                </div>
                            </div>
                            <p className="text-sm text-text-secondary mb-1">{card.title}</p>
                            <p className="text-3xl font-headline font-bold text-text-primary mb-1">{card.value}</p>
                            <p className="text-xs text-text-secondary">{card.note}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="border-border/80">
                <CardHeader className="pb-4">
                    <CardTitle className="text-xl">Filtres et recherche</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="text-xs text-text-secondary mb-2 block">Rechercher un utilisateur</label>
                            <div className="relative">
                                <Icon name="MagnifyingGlassIcon" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Nom ou email"
                                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs text-text-secondary mb-2 block">Type de compte</label>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value as UserFilter)}
                                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent"
                            >
                                <option value="all">Tous les types</option>
                                <option value="influencer">Influenceurs</option>
                                <option value="company">Entreprises</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
                        {statusFilters.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => setStatusFilter(option.value)}
                                className={cn(
                                    'px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all',
                                    statusFilter === option.value
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'bg-muted text-text-primary hover:bg-brand-accent/10'
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card className="border-border/80 overflow-hidden">
                <CardHeader className="pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                        <CardTitle className="text-xl">Liste des utilisateurs</CardTitle>
                        <p className="text-sm text-text-secondary mt-1">
                            {filteredUsers.length} resultat(s) sur {users.length}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="warning">{pendingSubmissionCount} a verifier</Badge>
                        <Badge variant="success">{validatedCount} valides</Badge>
                    </div>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/70">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary">Utilisateur</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary">Type</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary">Statut</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary">Infos</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary">Inscription</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-text-primary">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-14 text-center">
                                            <div className="flex flex-col items-center justify-center text-text-tertiary">
                                                <Icon name="UsersIcon" size={48} className="mb-4 opacity-50" />
                                                <p className="text-lg font-medium mb-2">Aucun utilisateur trouve</p>
                                                <p className="text-sm">
                                                    {searchQuery
                                                        ? 'Essayez de modifier vos filtres de recherche'
                                                        : 'Les utilisateurs inscrits apparaissent ici'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <tr key={user.id} className="hover:bg-muted/40 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-muted">
                                                        {user.avatar ? (
                                                            <AppImage src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-brand-accent/10 text-brand-accent font-bold">
                                                                {user.name.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-text-primary">{user.name}</p>
                                                        <p className="text-sm text-text-secondary">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant={user.type === 'influencer' ? 'secondary' : 'default'} className="w-fit">
                                                    {user.type === 'influencer' ? 'Influenceur' : 'Entreprise'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(user)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-text-secondary">
                                                {user.type === 'influencer' ? (
                                                    <div className="flex items-center gap-2">
                                                        <Icon name="UsersIcon" size={14} />
                                                        {user.followers ? `${user.followers.toLocaleString()} abonnes` : 'N/A'}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Icon name="MegaphoneIcon" size={14} />
                                                        {user.campaigns || 0} campagnes
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-text-secondary">
                                                {formatDateLabel(user.joinedDate)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    {(user.status === 'pending' || user.verification_status === 'submitted') && (
                                                        <Button
                                                            onClick={() => handleOpenValidation(user)}
                                                            size="sm"
                                                            className="h-8 px-3 text-xs bg-success hover:bg-success/90 focus-visible:ring-success"
                                                        >
                                                            <Icon name="CheckBadgeIcon" size={14} />
                                                            Verifier
                                                        </Button>
                                                    )}

                                                    {user.status !== 'suspended' && (user.status === 'validated' || user.verification_status === 'verified') && (
                                                        <Button
                                                            onClick={() => handleSuspend(user)}
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-3 text-xs border-error text-error hover:bg-error/10"
                                                        >
                                                            Suspendre
                                                        </Button>
                                                    )}

                                                    {user.status === 'suspended' && (
                                                        <Button
                                                            onClick={() => handleUnsuspend(user.id)}
                                                            variant="secondary"
                                                            size="sm"
                                                            className="h-8 px-3 text-xs"
                                                        >
                                                            Retirer suspension
                                                        </Button>
                                                    )}

                                                    <Link
                                                        href={user.type === 'influencer' ? `/influencer/${user.id}` : `/company/${user.id}`}
                                                        className="inline-flex items-center justify-center h-8 px-3 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors"
                                                    >
                                                        Profil
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {showValidationModal && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                            <div>
                                <h3 className="text-2xl font-headline font-bold text-text-primary">
                                    Verification du compte
                                </h3>
                                <p className="text-sm text-text-secondary">
                                    {selectedUser.name} ({selectedUser.type === 'company' ? 'Entreprise' : 'Influenceur'})
                                </p>
                            </div>
                            <button onClick={() => setShowValidationModal(false)} className="p-2 hover:bg-muted rounded-lg">
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-muted/50 p-4 rounded-lg">
                                <h4 className="font-bold text-text-primary mb-3 flex items-center gap-2">
                                    1. Informations d'identification
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-text-secondary block">Nom complet / Entreprise</span>
                                        <span className="font-semibold text-text-primary">{selectedUser.name}</span>
                                    </div>
                                    <div>
                                        <span className="text-text-secondary block">Email professionnel</span>
                                        <span className="font-semibold text-text-primary flex items-center gap-1">
                                            {selectedUser.email}
                                            <Icon name="CheckCircleIcon" size={14} className="text-success" />
                                        </span>
                                    </div>
                                    {selectedUser.type === 'company' && (
                                        <>
                                            <div>
                                                <span className="text-text-secondary block">Numero IFU</span>
                                                <span className="font-semibold text-text-primary">
                                                    {selectedUser.ifu_number || 'Non renseigne'}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-text-secondary block">Site web</span>
                                                {selectedUser.website ? (
                                                    <a
                                                        href={selectedUser.website}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="font-semibold text-brand-primary hover:underline flex items-center gap-1"
                                                    >
                                                        {selectedUser.website}
                                                        <Icon name="ArrowTopRightOnSquareIcon" size={14} />
                                                    </a>
                                                ) : (
                                                    <span className="font-semibold text-text-tertiary">Non renseigne</span>
                                                )}
                                            </div>
                                        </>
                                    )}
                                    {selectedUser.type === 'influencer' && selectedUser.idCardNumber && (
                                        <div>
                                            <span className="text-text-secondary block">Numero CNI / Passeport</span>
                                            <span className="font-semibold text-text-primary">{selectedUser.idCardNumber}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-text-primary mb-3 flex items-center gap-2">
                                    2. Documents justificatifs
                                </h4>
                                <div className="grid grid-cols-1 gap-4">
                                    {selectedUser.type === 'influencer' && selectedUser.id_document && (
                                        <div className="border border-border rounded-lg p-3">
                                            <p className="text-sm font-medium mb-2 text-text-secondary">
                                                Carte d'identite / Passeport
                                            </p>
                                            <div
                                                className="bg-muted h-64 rounded flex items-center justify-center overflow-hidden mb-2 relative group cursor-pointer"
                                                onClick={() => openImageModal(selectedUser.id_document!)}
                                            >
                                                <AppImage
                                                    src={selectedUser.id_document}
                                                    alt="Document d'identite"
                                                    className="w-full h-full object-contain"
                                                />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold flex items-center gap-2">
                                                        <Icon name="MagnifyingGlassPlusIcon" size={20} />
                                                        Voir en grand
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Icon name="DocumentTextIcon" size={16} className="text-success" />
                                                <span className="text-sm text-text-primary">Document soumis</span>
                                            </div>
                                        </div>
                                    )}

                                    {selectedUser.type === 'company' && selectedUser.ifu_document && (
                                        <div className="border border-border rounded-lg p-3">
                                            <p className="text-sm font-medium mb-2 text-text-secondary">Attestation IFU</p>
                                            <div
                                                className="bg-muted h-64 rounded flex items-center justify-center overflow-hidden mb-2 relative group cursor-pointer"
                                                onClick={() => openImageModal(selectedUser.ifu_document!)}
                                            >
                                                <AppImage
                                                    src={selectedUser.ifu_document}
                                                    alt="Attestation IFU"
                                                    className="w-full h-full object-contain"
                                                />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <button className="px-4 py-2 bg-white text-black rounded-lg text-sm font-bold flex items-center gap-2">
                                                        <Icon name="MagnifyingGlassPlusIcon" size={20} />
                                                        Voir en grand
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Icon name="DocumentTextIcon" size={16} className="text-success" />
                                                <span className="text-sm text-text-primary">Document soumis</span>
                                            </div>
                                        </div>
                                    )}

                                    {!hasRequiredDocument(selectedUser) && (
                                        <div className="p-8 text-center bg-muted/30 rounded-lg border border-dashed border-border">
                                            <Icon name="DocumentIcon" size={32} className="mx-auto text-text-tertiary mb-2" />
                                            <p className="text-text-secondary">Aucun document n'a ete soumis pour verification.</p>
                                            <p className="text-xs text-error mt-1">Impossible de valider sans document justificatif.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-brand-primary/5 p-4 rounded-lg flex gap-3 items-start">
                                <Icon name="InformationCircleIcon" size={20} className="text-brand-primary flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-text-secondary">
                                    En validant ce compte, vous confirmez avoir verifie l'exactitude des informations et la validite des documents fournis.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-3 mt-8 pt-4 border-t border-border">
                            <Button
                                onClick={() => setShowValidationModal(false)}
                                variant="outline"
                                className="flex-1"
                            >
                                Annuler
                            </Button>
                            <Button
                                onClick={confirmValidation}
                                disabled={!hasRequiredDocument(selectedUser)}
                                className="flex-1 bg-success hover:bg-success/90 focus-visible:ring-success"
                            >
                                <Icon name="CheckBadgeIcon" size={18} />
                                Valider le compte
                            </Button>
                            <Button
                                variant="outline"
                                className="flex-1 border-error text-error hover:bg-error/10"
                                onClick={() => {
                                    alert('Demande de documents supplementaires envoyee a utilisateur.');
                                    setShowValidationModal(false);
                                }}
                            >
                                Rejeter / Precisions
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {showSuspendModal && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">
                                Suspendre le compte
                            </h3>
                            <button onClick={() => setShowSuspendModal(false)} className="p-2 hover:bg-muted rounded-lg">
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="mb-4">
                            <p className="text-text-secondary mb-4">
                                Voulez-vous suspendre le compte de <span className="font-semibold text-text-primary">{selectedUser.name}</span> ?
                            </p>

                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    Raison de la suspension
                                </label>
                                <textarea
                                    value={suspendReason}
                                    onChange={(e) => setSuspendReason(e.target.value)}
                                    rows={4}
                                    placeholder="Expliquez la raison de la suspension..."
                                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button
                                onClick={() => setShowSuspendModal(false)}
                                variant="outline"
                                className="flex-1"
                            >
                                Annuler
                            </Button>
                            <Button
                                onClick={confirmSuspend}
                                disabled={!suspendReason.trim()}
                                className="flex-1 bg-error hover:bg-error/90 focus-visible:ring-error"
                            >
                                Suspendre
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {showImageModal && selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in"
                    onClick={() => setShowImageModal(false)}
                >
                    <button
                        onClick={() => setShowImageModal(false)}
                        className="absolute top-4 right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
                    >
                        <Icon name="XMarkIcon" size={24} className="text-white" />
                    </button>

                    <div
                        className="max-w-6xl max-h-[90vh] w-full h-full flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={selectedImage}
                            alt="Document en grand"
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                        />
                    </div>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full">
                        <p className="text-white text-sm font-medium">Cliquez n'importe ou pour fermer</p>
                    </div>
                </div>
            )}
        </div>
    );
}