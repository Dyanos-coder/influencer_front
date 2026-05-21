'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';

export default function RootPage() {
    const router = useRouter();

    useEffect(() => {
        // Redirect authenticated users to dashboard, otherwise to homepage
        if (authService.isAuthenticated()) {
            const user = authService.getUser();
            if (user?.role === 'admin') {
                router.push('/admin');
            } else {
                router.push('/professional-dashboards');
            }
        } else {
            router.push('/homepage');
        }
    }, [router]);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-text-secondary">Redirection...</p>
            </div>
        </div>
    );
}