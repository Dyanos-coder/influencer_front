'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/common/Header';
import Icon from '@/components/ui/AppIcon';

export default function PaymentCancelledPage() {
    const router = useRouter();
    const params = useParams();
    const campaignId = params.id as string;
    const [isRetrying, setIsRetrying] = useState(false);

    const handleRetryPayment = async () => {
        setIsRetrying(true);
        try {
            // Redirect back to campaign detail to retry payment
            router.push(`/campaign-creation-studio/${campaignId}`);
        } catch (error) {
            console.error('Error redirecting:', error);
            setIsRetrying(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    {/* Error Card */}
                    <div className="bg-card rounded-xl shadow-warm-lg p-8 md:p-12 text-center">
                        <div className="mb-6 flex justify-center">
                            <div className="w-20 h-20 rounded-full bg-error/20 flex items-center justify-center">
                                <Icon name="XMarkIcon" size={48} className="text-error" />
                            </div>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-headline font-bold text-text-primary mb-4">
                            Paiement annulé
                        </h1>

                        <p className="text-lg text-text-secondary mb-2">
                            Votre paiement n'a pas été complété.
                        </p>

                        <p className="text-text-tertiary mb-8">
                            Pas d'inquiétude, vous pouvez essayer à nouveau. Votre campagne n'a pas été publiée tant que le paiement n'est pas complété.
                        </p>

                        {/* Info Alert */}
                        <div className="bg-warning/10 border border-warning rounded-lg p-4 mb-8 text-left">
                            <div className="flex gap-3 items-start">
                                <Icon name="ExclamationTriangleIcon" size={20} className="text-warning flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-warning mb-1">Raisons possibles</p>
                                    <ul className="text-sm text-text-secondary space-y-1">
                                        <li>• Vous avez annulé la transaction</li>
                                        <li>• Une erreur s'est produite lors du paiement</li>
                                        <li>• Votre méthode de paiement a été refusée</li>
                                        <li>• La session a expiré</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={handleRetryPayment}
                                disabled={isRetrying}
                                className="px-8 py-3 bg-warning text-white rounded-lg font-bold hover:shadow-warm-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isRetrying ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Redirection...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icon name="ArrowPathIcon" size={20} />
                                        <span>Réessayer le paiement</span>
                                    </>
                                )}
                            </button>

                            <Link
                                href={`/campaign-creation-studio/${campaignId}`}
                                className="px-8 py-3 border border-border text-text-primary rounded-lg font-bold hover:bg-muted transition-all flex items-center justify-center gap-2"
                            >
                                <Icon name="ArrowLeftIcon" size={20} />
                                <span>Revenir aux détails</span>
                            </Link>
                        </div>
                    </div>

                    {/* Troubleshooting Section */}
                    <div className="mt-8 bg-card rounded-xl shadow-warm-md p-6">
                        <h2 className="text-xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                            <Icon name="QuestionMarkCircleIcon" size={24} className="text-brand-accent" />
                            Besoin d'aide?
                        </h2>
                        <div className="space-y-4 text-text-secondary">
                            <p>
                                Si vous continuez à avoir des problèmes avec le paiement, nos équipes sont là pour vous aider :
                            </p>
                            <ul className="space-y-2">
                                <li>📧 Email : <span className="font-semibold text-text-primary">support@influencer.app</span></li>
                                <li>💬 Chat : Disponible dans votre tableau de bord</li>
                                <li>🔔 Notification : Vous recevrez un email récapitulatif</li>
                            </ul>
                        </div>
                        
                        <Link
                            href="/contact"
                            className="mt-4 inline-block px-6 py-2 bg-brand-accent text-white rounded-lg font-semibold hover:shadow-warm-md transition-all"
                        >
                            Contacter le support
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}