'use client';

import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

export default function CompanyProfilePage() {
    const params = useParams();
    const router = useRouter();
    const companyId = params.id as string;

    // Mock data - In production this would come from API based on ID
    const company = {
        id: companyId,
        name: "TechCorp Benin",
        industry: "Technologie & Innovation",
        location: "Cotonou, Bénin",
        website: "https://techcorp.bj",
        description: "TechCorp Benin est le leader des solutions numériques innovantes en Afrique de l'Ouest. Nous transformons la manière dont les entreprises interagissent avec la technologie.",
        metrics: {
            campaigns: 12,
            activeInfluencers: 45,
            totalReach: "1.2M",
            joinedDate: "Jan 2024"
        },
        avatar: "https://ui-avatars.com/api/?name=TechCorp+Benin&background=0D8ABC&color=fff&size=200",
        cover: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop"
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pb-12">
                {/* Cover Image */}
                <div className="h-64 md:h-80 w-full relative">
                    <AppImage
                        src={company.cover}
                        alt="Cover"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 lg:px-8 relative -mt-20">
                    <div className="flex flex-col md:flex-row items-end gap-6 mb-8">
                        <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl border-4 border-background bg-surface shadow-warm-lg overflow-hidden flex-shrink-0">
                            <AppImage
                                src={company.avatar}
                                alt={company.name}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <div className="flex-1 mb-2">
                            <h1 className="text-3xl md:text-4xl font-headline font-bold text-white mb-2 shadow-sm">
                                {company.name}
                            </h1>
                            <div className="flex flex-wrap items-center gap-4 text-white/90 font-medium">
                                <span className="flex items-center gap-1 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
                                    <Icon name="BuildingOfficeIcon" size={16} />
                                    {company.industry}
                                </span>
                                <span className="flex items-center gap-1 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
                                    <Icon name="MapPinIcon" size={16} />
                                    {company.location}
                                </span>
                                <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-brand-accent transition-colors bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
                                    <Icon name="GlobeAltIcon" size={16} />
                                    Site Web
                                </a>
                            </div>
                        </div>

                        <div className="mb-4 md:mb-2 flex gap-3">
                            <button onClick={() => router.back()} className="px-4 py-2 bg-white text-text-primary rounded-lg font-bold shadow-sm hover:bg-muted transition-colors">
                                Retour
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            <section className="bg-card rounded-xl p-6 shadow-warm-sm">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4">À propos</h2>
                                <p className="text-text-secondary leading-relaxed">
                                    {company.description}
                                </p>
                            </section>

                            <section className="bg-card rounded-xl p-6 shadow-warm-sm">
                                <h2 className="text-xl font-headline font-bold text-text-primary mb-4">Dernières Campagnes</h2>
                                <div className="bg-muted/50 rounded-lg p-8 text-center border border-dashed border-border">
                                    <p className="text-text-secondary">Les campagnes actives seront listées ici.</p>
                                </div>
                            </section>
                        </div>

                        {/* Sidebar Stats */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-card rounded-xl p-6 shadow-warm-sm">
                                <h2 className="text-lg font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                                    <Icon name="ChartBarIcon" size={20} className="text-brand-accent" />
                                    Performance
                                </h2>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <span className="text-text-secondary">Campagnes lancées</span>
                                        <span className="font-bold text-text-primary text-lg">{company.metrics.campaigns}</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <span className="text-text-secondary">Influenceurs actifs</span>
                                        <span className="font-bold text-text-primary text-lg">{company.metrics.activeInfluencers}</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <span className="text-text-secondary">Portée totale</span>
                                        <span className="font-bold text-brand-accent text-lg">{company.metrics.totalReach}</span>
                                    </div>
                                </div>

                                <div className="mt-6 pt-6 border-t border-border">
                                    <p className="text-sm text-text-tertiary">
                                        Membre depuis {company.metrics.joinedDate}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}