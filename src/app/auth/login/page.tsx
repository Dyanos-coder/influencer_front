'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/services/authService';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import Image from 'next/image';
import brandLogo from '@/assets/clapinfluence logo.png';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const registered = searchParams.get('registered');

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await authService.login(formData);

            // Redirect based on role
            if (result.role === 'admin') {
                router.push('/admin');
            } else if (result.role === 'company') {
                router.push('/professional-dashboards'); // Or company specific dashboard
            } else {
                router.push('/professional-dashboards');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl bg-card rounded-2xl shadow-warm-lg overflow-hidden flex flex-col md:flex-row border border-border">
            {/* Left Side - Visual */}
            <div className="w-full md:w-1/2 bg-surface text-text-inverse relative p-12 flex flex-col justify-between overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <AppImage
                        src="https://images.unsplash.com/photo-1556761175-4b46a572b786?q=80&w=2574&auto=format&fit=crop"
                        alt="Business meeting"
                        className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/95 to-brand-primary/95 mix-blend-multiply"></div>
                    <div className="absolute inset-0 bg-black/40"></div>
                </div>

                <div className="relative z-10">
                    <div className="mb-6">
                        <Image
                            src={brandLogo}
                            alt="Clap Influence logo"
                            width={180}
                            height={54}
                            className="h-12 w-auto object-contain drop-shadow-lg"
                            priority
                        />
                    </div>
                    <h1 className="text-4xl font-headline font-bold text-white mb-4 leading-tight drop-shadow-lg">
                        Bon retour parmi nous !
                    </h1>
                    <p className="text-white font-body text-lg drop-shadow-md">
                        Accédez à votre tableau de bord et gérez vos campagnes ou collaborations en toute simplicité.
                    </p>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full md:w-1/2 p-8 md:p-12 bg-card">
                <div className="max-w-md mx-auto">
                    <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">Connexion</h2>
                    <p className="text-text-secondary mb-8">Entrez vos identifiants pour accéder à votre espace.</p>

                    {registered && (
                        <div className="mb-6 p-4 rounded-lg bg-success/10 border border-success/20 flex items-start space-x-3">
                            <Icon name="CheckCircleIcon" size={20} className="text-success flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-success font-medium">Inscription réussie ! Vous pouvez maintenant vous connecter.</p>
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-error/10 border border-error/20 flex items-start space-x-3">
                            <Icon name="ExclamationTriangleIcon" size={20} className="text-error flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-error font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-text-primary mb-2" htmlFor="email">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Icon name="EnvelopeIcon" size={18} className="text-text-tertiary" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all"
                                    placeholder="votre@email.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-bold text-text-primary" htmlFor="password">Mot de passe</label>
                                <a href="#" className="text-sm font-medium text-brand-primary hover:text-brand-accent transition-colors">
                                    Mot de passe oublié ?
                                </a>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Icon name="LockClosedIcon" size={18} className="text-text-tertiary" />
                                </div>
                                <input
                                    id="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg text-sm text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 px-4 bg-brand-primary hover:bg-brand-primary/90 text-white font-bold rounded-lg shadow-brand-md hover:shadow-brand-lg transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Connexion...</span>
                                    </>
                                ) : (
                                    <span>Se connecter</span>
                                )}
                            </button>
                        </div>

                        <p className="text-center text-sm text-text-secondary mt-6">
                            Pas encore de compte ?{' '}
                            <Link href="/auth/register" className="font-bold text-brand-primary hover:text-brand-accent transition-colors">
                                Créer un compte
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-brand-accent/5 rounded-full blur-3xl opacity-60"></div>
                <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] bg-brand-primary/5 rounded-full blur-3xl opacity-60"></div>
            </div>

            {/* Home Button */}
            <Link
                href="/homepage"
                className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-card/80 backdrop-blur-md border border-border rounded-lg text-text-primary hover:bg-card hover:shadow-warm-md transition-all group"
            >
                <Icon name="HomeIcon" size={20} className="group-hover:scale-110 transition-transform" />
                <span className="font-medium text-sm">Accueil</span>
            </Link>

            <Suspense fallback={<div>Loading...</div>}>
                <LoginForm />
            </Suspense>
        </div>
    );
}