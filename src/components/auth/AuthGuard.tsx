'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/services/authService';

const PUBLIC_PATHS = [
    '/',
    '/homepage',
    '/influencer-discovery-engine',
    '/market-insights-portal', // Events page - accessible to everyone
    '/auth/login',
    '/auth/register'
];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            setChecking(true);

            // Vérifier si on est sur une page publique
            const isPublicPath = PUBLIC_PATHS.some(path => {
                if (path === '/' && pathname !== '/') return false;
                return pathname.startsWith(path);
            });

            // Vérifier si un token existe
            const token = authService.getToken();

            if (token) {
                // Vérifier la validité du token auprès du serveur
                try {
                    const result = await authService.verifyToken();
                    
                    if (!result.valid) {
                        // Token invalide, déconnecter
                        console.log('🔐 Token invalide, déconnexion...');
                        authService.logout();
                        return;
                    }

                    // Token valide
                    setAuthorized(true);
                } catch (error) {
                    // Erreur de vérification, déconnecter par sécurité
                    console.error('Erreur vérification token:', error);
                    authService.logout();
                    return;
                }
            } else {
                // Pas de token
                if (isPublicPath) {
                    setAuthorized(true);
                } else {
                    setAuthorized(false);
                    router.push('/auth/login');
                }
            }

            setChecking(false);
        };

        checkAuth();
    }, [pathname, router]);

    // Si on vérifie encore, afficher un loader ou rien
    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
            </div>
        );
    }

    // Page publique ou autorisé
    const isPublic = PUBLIC_PATHS.some(path => pathname.startsWith(path) || (path === '/' && pathname === '/'));
    
    if (isPublic || authorized) {
        return <>{children}</>;
    }

    // Non autorisé sur page protégée
    return null;
}