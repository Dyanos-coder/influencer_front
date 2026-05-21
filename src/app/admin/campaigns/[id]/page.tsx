'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

export default function AdminCampaignDetailPage() {
    const router = useRouter();
    const params = useParams();
    const campaignId = params.id as string;

    const [showSuspendModal, setShowSuspendModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [suspendReason, setSuspendReason] = useState('');

    // Mock Data (merged structure from Admin previous view and Influencer view)
    const campaign = {
        id: campaignId,
        title: 'Lancement Nouvelle Collection Mode Africaine',
        company: 'AfroStyle Fashion',
        companyId: '2',
        companyLogo: 'https://ui-avatars.com/api/?name=AfroStyle+Fashion&background=FF4D6A&color=fff',
        description: 'Recherche d\'influenceurs mode pour promouvoir notre nouvelle collection capsule inspirée de la culture béninoise moderne. Notre nouvelle collection capsule "Héritage Moderne" fusionne l\'artisanat traditionnel béninois avec des coupes contemporaines.',
        category: 'Mode',
        budget: '500 000 FCFA',
        deadline: '2024-04-15',
        startDate: '2024-03-01',
        endDate: '2024-04-01',
        image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800',
        applicants: 12,
        status: 'active',
        objectives: [
            'Créer 3 posts Instagram mettant en valeur la collection',
            'Réaliser 2 stories par semaine pendant la durée de la campagne',
        ],
        requirements: [
            'Minimum 10 000 abonnés sur Instagram',
            'Taux d\'engagement supérieur à 5%',
        ],
        platforms: ["Instagram", "TikTok"],
        influencers: [
            { id: '1', name: 'Aminata Diallo', status: 'accepted', avatar: 'https://img.rocket.new/generatedImages/rocket_gen_img_1bb82b4f0-1767367743851.png', date: '12 Mars 2024' },
            { id: '3', name: 'Fatoumata Sow', status: 'pending', avatar: 'https://img.rocket.new/generatedImages/rocket_gen_img_18fab4af3-1763293904259.png', date: '14 Mars 2024' },
            { id: '5', name: 'Kofi Mensah', status: 'accepted', avatar: 'https://img.rocket.new/generatedImages/rocket_gen_img_1cdb14877-1763295119991.png', date: '10 Mars 2024' }
        ]
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    };

    const handleSuspend = () => {
        if (!suspendReason.trim()) {
            alert('Veuillez indiquer une raison');
            return;
        }
        alert(`Campagne suspendue pour la raison : ${suspendReason}`);
        setShowSuspendModal(false);
    };

    const handleDelete = () => {
        alert("Campagne supprimée définitivement");
        router.push('/admin/campaigns');
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    {/* Top Bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors"
                        >
                            <Icon name="ArrowLeftIcon" size={20} />
                            <span className="text-sm font-medium">Retour aux campagnes</span>
                        </button>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowSuspendModal(true)}
                                className="px-4 py-2 border border-warning text-warning hover:bg-warning/10 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                            >
                                <Icon name="PauseCircleIcon" size={18} />
                                Suspendre
                            </button>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                className="px-4 py-2 bg-error text-white hovered:bg-error/90 rounded-lg text-sm font-bold transition-colors shadow-sm flex items-center gap-2"
                            >
                                <Icon name="TrashIcon" size={18} />
                                Supprimer
                            </button>
                        </div>
                    </div>

                    {/* Hero Section (Copied Style) */}
                    <div className="bg-card rounded-xl shadow-warm-lg overflow-hidden mb-8">
                        <div className="relative h-64 md:h-80">
                            <AppImage
                                src={campaign.image}
                                alt={campaign.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

                            {/* Category Badge */}
                            <div className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg flex items-center gap-2">
                                <p className="text-sm font-semibold text-text-primary">{campaign.category}</p>
                                <span className={`w-2 h-2 rounded-full ${campaign.status === 'active' ? 'bg-success' : 'bg-text-tertiary'}`}></span>
                            </div>
                        </div>

                        <div className="p-6 md:p-8">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                            <AppImage src={campaign.companyLogo} alt={campaign.company} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-text-secondary">Proposé par</p>
                                            <p className="font-semibold text-text-primary">{campaign.company}</p>
                                        </div>
                                    </div>

                                    <h1 className="text-3xl md:text-3xl font-headline font-bold text-text-primary mb-4 leading-tight">
                                        {campaign.title}
                                    </h1>
                                    <p className="text-lg text-text-secondary mb-6 leading-relaxed">
                                        {campaign.description}
                                    </p>
                                </div>

                                <div className="md:ml-6">
                                    <div className="bg-muted/50 border border-border rounded-xl p-6 min-w-[280px]">
                                        <div className="mb-4">
                                            <p className="text-sm text-text-secondary mb-1">Budget Total</p>
                                            <p className="text-3xl font-headline font-bold text-brand-primary">
                                                {campaign.budget}
                                            </p>
                                        </div>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex items-center gap-3 text-text-secondary">
                                                <Icon name="CalendarIcon" size={18} className="text-text-tertiary" />
                                                <span>Du {formatDate(campaign.startDate)} au {formatDate(campaign.endDate)}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-text-secondary">
                                                <Icon name="UserGroupIcon" size={18} className="text-text-tertiary" />
                                                <span>{campaign.applicants} candidatures</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* Participants (Admin Exclusive) */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6 border border-brand-accent/20">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Icon name="UsersIcon" size={24} className="text-brand-accent" />
                                    Influenceurs Participants ({campaign.influencers.length})
                                </h2>
                                <div className="space-y-3">
                                    {campaign.influencers.map((influencer) => (
                                        <div key={influencer.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors border border-border">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full overflow-hidden">
                                                    <AppImage src={influencer.avatar} alt={influencer.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-text-primary text-sm">{influencer.name}</p>
                                                    <p className="text-xs text-text-secondary">Candidature : {influencer.date}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${influencer.status === 'accepted' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                                                }`}>
                                                {influencer.status === 'accepted' ? 'Accepté' : 'En attente'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Objectives */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Icon name="TargetIcon" size={24} className="text-brand-accent" />
                                    Objectifs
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

                            {/* Platforms */}
                            <div className="bg-card rounded-xl shadow-warm-md p-6">
                                <h3 className="text-lg font-headline font-bold text-text-primary mb-4">
                                    Plateformes
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {campaign.platforms.map((platform) => (
                                        <span key={platform} className="px-3 py-1 bg-muted rounded-full text-sm font-medium text-text-primary border border-border">
                                            {platform}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Suspend Modal */}
            {showSuspendModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-warm-lg max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-headline font-bold text-text-primary">
                                Suspendre la campagne
                            </h3>
                            <button onClick={() => setShowSuspendModal(false)} className="p-2 hover:bg-muted rounded-lg">
                                <Icon name="XMarkIcon" size={24} />
                            </button>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-bold text-text-primary mb-2">
                                Raison de la suspension *
                            </label>
                            <textarea
                                value={suspendReason}
                                onChange={(e) => setSuspendReason(e.target.value)}
                                rows={4}
                                placeholder="Expliquez pourquoi cette campagne doit être suspendue..."
                                className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowSuspendModal(false)}
                                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSuspend}
                                disabled={!suspendReason.trim()}
                                className="flex-1 px-4 py-2 bg-error text-white rounded-lg font-bold hover:shadow-md transition-all disabled:opacity-50"
                            >
                                Suspendre
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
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
                            Cette action est irréversible. Toutes les données, messages et candidatures associés à cette campagne seront supprimés définitivement.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleDelete}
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