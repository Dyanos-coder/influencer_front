'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CallConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    participantName: string;
}

export default function CallConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    participantName
}: CallConfirmationModalProps) {
    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    if (!isOpen || !isHydrated) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-sm rounded-xl shadow-warm-xl border border-border p-6 animate-fade-in">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Icon name="PhoneIcon" size={32} className="text-brand-primary" />
                    </div>
                    <h2 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Démarrer un appel ?
                    </h2>
                    <p className="text-text-secondary">
                        Vous êtes sur le point de générer un lien d'appel avec <span className="font-semibold text-text-primary">{participantName}</span>.
                    </p>
                </div>

                <div className="flex space-x-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-border rounded-lg text-text-secondary hover:bg-muted font-medium transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 font-medium shadow-sm transition-colors"
                    >
                        Confirmer
                    </button>
                </div>
            </div>
        </div>
    );
}