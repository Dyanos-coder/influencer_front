'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';
import { profileService } from '@/services/profileService';

export default function AdminProfilePage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const loadProfile = async () => {
            try {
                setLoading(true);
                const profile = await profileService.getMyProfile();
                setEmail(profile?.email || '');
            } catch (error: any) {
                setErrorMessage(error.message || 'Impossible de charger le profil admin.');
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        const normalizedEmail = email.trim();
        if (!normalizedEmail) {
            setErrorMessage('L\'email est requis.');
            return;
        }

        if (password && password.length < 6) {
            setErrorMessage('Le mot de passe doit contenir au moins 6 caracteres.');
            return;
        }

        if (password && password !== confirmPassword) {
            setErrorMessage('La confirmation du mot de passe ne correspond pas.');
            return;
        }

        try {
            setIsSaving(true);
            await profileService.updateAccount({
                email: normalizedEmail,
                password: password || undefined
            });
            setSuccessMessage('Profil admin mis a jour avec succes.');
            setPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            setErrorMessage(error.message || 'Erreur lors de la mise a jour du profil admin.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-3xl mx-auto space-y-6">
                    <div>
                        <h1 className="text-3xl font-headline font-bold text-text-primary mb-2">
                            Profil Admin
                        </h1>
                        <p className="text-text-secondary">
                            Modifiez les informations de connexion de votre compte administrateur.
                        </p>
                    </div>

                    {loading && (
                        <div className="bg-card rounded-xl shadow-warm-md p-8 text-center">
                            <div className="animate-spin mx-auto mb-4 w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full"></div>
                            <p className="text-text-secondary">Chargement du profil...</p>
                        </div>
                    )}

                    {!loading && (
                        <form onSubmit={handleSubmit} className="bg-card rounded-xl shadow-warm-md p-6 space-y-5">
                            {errorMessage && (
                                <div className="bg-error/10 border border-error/20 rounded-lg p-4 flex items-center gap-3">
                                    <Icon name="ExclamationTriangleIcon" size={20} className="text-error" />
                                    <p className="text-sm text-error">{errorMessage}</p>
                                </div>
                            )}

                            {successMessage && (
                                <div className="bg-success/10 border border-success/20 rounded-lg p-4 flex items-center gap-3">
                                    <Icon name="CheckCircleIcon" size={20} className="text-success" />
                                    <p className="text-sm text-success">{successMessage}</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-text-primary mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                    placeholder="admin@exemple.com"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Nouveau mot de passe
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                        placeholder="Laisser vide pour conserver"
                                    />
                                    <p className="text-xs text-text-secondary mt-1">Minimum 6 caracteres</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-text-primary mb-2">
                                        Confirmer mot de passe
                                    </label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                                        placeholder="Retapez le mot de passe"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                                >
                                    {isSaving ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Enregistrement...
                                        </>
                                    ) : (
                                        <>
                                            <Icon name="CheckIcon" size={18} />
                                            Enregistrer les modifications
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}