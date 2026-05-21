import type { Metadata } from 'next';
import { Suspense } from 'react';
import Header from '@/components/common/Header';
import CampaignManagementTabs from './components/CampaignManagementTabs';

export const metadata: Metadata = {
  title: 'Gestion de Campagnes - Clap Influence',
  description: 'Créez, gérez et suivez vos campagnes d\'influence. Gérez les candidatures des influenceurs et suivez vos performances.',
};

export default function CampaignManagementPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="min-h-screen bg-background pt-20 flex items-center justify-center"><div className="text-text-secondary">Chargement...</div></div>}>
        <CampaignManagementTabs />
      </Suspense>
    </>
  );
}