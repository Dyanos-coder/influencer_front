'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import CampaignStudioInteractive from './CampaignStudioInteractive';
import MyCampaignsList from './MyCampaignsList';
import AllApplications from './AllApplications';

export default function CampaignManagementTabs() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const editId = searchParams.get('edit');
    const [activeTab, setActiveTab] = useState<'create' | 'list' | 'applications'>(editId ? 'create' : 'list');

    useEffect(() => {
        // Keep tab selection aligned with explicit edit links.
        if (editId) {
            setActiveTab('create');
        }
    }, [editId]);

    useEffect(() => {
        // If user leaves create tab, drop stale edit query so reopening create starts fresh.
        if (activeTab !== 'create' && editId) {
            router.replace(pathname);
        }
    }, [activeTab, editId, pathname, router]);

    const tabs = [
        { id: 'create' as const, label: 'Créer Campagne', icon: 'PlusCircleIcon' },
        { id: 'list' as const, label: 'Mes Campagnes', icon: 'RectangleStackIcon' },
        { id: 'applications' as const, label: 'Candidatures', icon: 'UserGroupIcon' },
    ];

    return (
        <div className="min-h-screen bg-background pt-20 pb-12 px-4 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-2">
                        Gestion de Campagnes
                    </h1>
                    <p className="text-base lg:text-lg font-body text-text-secondary">
                        Créez, gérez et suivez vos campagnes d'influence
                    </p>
                </div>

                {/* Tabs */}
                <div className="bg-card rounded-xl shadow-warm-md p-2 mb-6">
                    <div className="flex items-center gap-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                data-tab={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === tab.id
                                        ? 'bg-brand-accent text-white shadow-brand-md'
                                        : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                                    }`}
                            >
                                <Icon name={tab.icon} size={20} variant={activeTab === tab.id ? 'solid' : 'outline'} />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <div>
                    {activeTab === 'create' && (
                        <CampaignStudioInteractive
                            key={editId ? `edit-${editId}` : 'create-new'}
                            editId={editId || undefined}
                        />
                    )}
                    {activeTab === 'list' && <MyCampaignsList />}
                    {activeTab === 'applications' && <AllApplications />}
                </div>
            </div>
        </div>
    );
}