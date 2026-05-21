import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import CampaignsManagement from '../components/CampaignsManagement';

export const metadata: Metadata = {
    title: 'Gestion des Campagnes - Admin | Clap Influence',
    description: 'Administration des campagnes sur Clap Influence',
};

export default function AdminCampaignsPage() {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-20 pb-12 px-4 lg:px-8">
                <CampaignsManagement />
            </main>
        </div>
    );
}