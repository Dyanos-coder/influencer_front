import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import UserManagement from '../components/UserManagement';

export const metadata: Metadata = {
    title: 'Gestion Utilisateurs - Admin',
    description: 'Gérer les utilisateurs de la plateforme',
};

export default function AdminUsersPage() {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-20 pb-12 px-4 lg:px-8">
                <UserManagement />
            </main>
        </div>
    );
}