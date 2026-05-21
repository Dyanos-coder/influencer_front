import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import ComplaintsManagement from '../components/ComplaintsManagement';

export const metadata: Metadata = {
    title: 'Gestion des Plaintes - Admin',
    description: 'Gérer les plaintes de la plateforme',
};

export default function AdminComplaintsPage() {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-20 pb-12 px-4 lg:px-8">
                <ComplaintsManagement />
            </main>
        </div>
    );
}