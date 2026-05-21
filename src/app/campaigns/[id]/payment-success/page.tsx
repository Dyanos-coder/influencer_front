'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';

export default function PaymentSuccessPage() {
    const router = useRouter();
    const params = useParams();
    const campaignId = params.id as string;
    const [secondsLeft, setSecondsLeft] = useState(5);

    useEffect(() => {
        // Auto-redirect after 5 seconds
        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    router.push(`/campaign-creation-studio/${campaignId}`);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [campaignId, router]);

    return (
        <div className="min-h-screen bg-background">
            <Header />
            
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    {/* Success Card */}
                    <div className="bg-card rounded-xl shadow-warm-lg p-8 md:p-12 text-center">
                        <div className="mb-6 flex justify-center">
                            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center animate-pulse">
                                <Icon name="CheckCircleIcon" size={48} className="text-success" />
                            </div>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-headline font-bold text-text-primary mb-4">
                            Paiement réussi ! 🎉
                        </h1>

                        <p className="text-lg text-text-secondary mb-2">
                            Votre campagne a été activée avec succès.
                        </p>

                        <p className="text-text-tertiary mb-8">
                            votre paiement a été traité et votre campagne est maintenant en attente de vérification par les influenceurs.
                        </p>

                        {/* Info Alert */}
                        <div className="bg-success/10 border border-success rounded-lg p-4 mb-8 text-left">
                            <div className="flex gap-3 items-start">
                                <Icon name="InformationCircleIcon" size={20} className="text-success flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-success mb-1">Ce qu'il se passe maintenant</p>
                                    <ul className="text-sm text-text-secondary space-y-1">
                                        <li>✓ Les influenceurs peuvent maintenant accepter votre campagne</li>
                                        <li>✓ Vous recevrez des notifications des nouveaux participants</li>
                                        <li>✓ Vous pouvez suivre la progression depuis votre tableau de bord</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Auto-Redirect Notice */}
                        <div className="bg-muted/50 border border-border rounded-lg p-4 mb-8">
                            <p className="text-text-secondary">
                                Redirection vers les détails de votre campagne dans <span className="font-bold text-brand-accent">{secondsLeft}s</span>...
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => router.push(`/campaign-creation-studio/${campaignId}`)}
                                className="px-8 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-warm-md transition-all flex items-center justify-center gap-2"
                            >
                                <Icon name="ArrowLeftIcon" size={20} />
                                <span>Voir les détails de la campagne</span>
                            </button>

                            <Link
                                href="/campaigns"
                                className="px-8 py-3 border border-brand-accent text-brand-accent rounded-lg font-bold hover:bg-brand-accent/10 transition-all flex items-center justify-center gap-2"
                            >
                                <Icon name="HomeIcon" size={20} />
                                <span>Retour aux campagnes</span>
                            </Link>
                        </div>
                    </div>

                    {/* Support Info */}
                    <div className="mt-8 p-6 bg-muted rounded-lg text-center">
                        <p className="text-sm text-text-secondary mb-2">
                            Vous avez des questions ?
                        </p>
                        <Link
                            href="/contact"
                            className="text-brand-accent font-semibold hover:underline"
                        >
                            Contactez notre équipe d'assistance
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}