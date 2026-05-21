'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { campaignService } from '@/services/campaignService';

interface EventDetailsProps {
    eventId: string;
}

interface Event {
    id: number | string;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    location?: string;
    company_id: number;
    company_name?: string;
    budget?: number;
    campaign_data?: any;
    status: string;
}

export default function EventDetailsInteractive({ eventId }: EventDetailsProps) {
    const router = useRouter();
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEventDetails = async () => {
            try {
                setLoading(true);
                const data = await campaignService.getCampaignDetails(eventId);
                setEvent(data);
            } catch (err) {
                console.error('Erreur lors du chargement de l\'événement:', err);
                setError('Impossible de charger les détails de l\'événement');
            } finally {
                setLoading(false);
            }
        };

        fetchEventDetails();
    }, [eventId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-text-secondary">Chargement des détails...</p>
                </div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-card rounded-xl shadow-warm-md p-8 text-center">
                    <Icon name="ExclamationTriangleIcon" size={48} className="text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">
                        Événement non trouvé
                    </h2>
                    <p className="text-text-secondary mb-6">{error || 'Cet événement n\'existe pas ou n\'est plus disponible.'}</p>
                    <button
                        onClick={() => router.push('/market-insights-portal')}
                        className="px-6 py-3 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all"
                    >
                        Retour aux événements
                    </button>
                </div>
            </div>
        );
    }

    const eventData = typeof event.campaign_data === 'string' 
        ? JSON.parse(event.campaign_data) 
        : event.campaign_data || {};

    const bannerImage = eventData.bannerImage || eventData.image || eventData.coverImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800';
    const time = eventData.event_time || eventData.time || '09:00';
    const location = eventData.location || event.location || 'Lieu à définir';
    const organizer = event.company_name || eventData.organizer || eventData.companyName || 'Non spécifié';
    const category = eventData.category || 'Événement';
    const tags = eventData.tags || [];
    
    // Coordonnées GPS pour la carte - utiliser celles stockées ou géocoder l'adresse
    const latitude = eventData.latitude || null;
    const longitude = eventData.longitude || null;

    // Debug - afficher ce qui est dans les données
    console.log('Event Data:', eventData);
    console.log('Latitude:', latitude, 'Longitude:', longitude);
    console.log('Location:', location);

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Bouton retour */}
            <button
                onClick={() => router.push('/market-insights-portal')}
                className="flex items-center gap-2 text-text-secondary hover:text-brand-accent transition-colors"
            >
                <Icon name="ChevronLeftIcon" size={20} />
                <span>Retour aux événements</span>
            </button>

            {/* Bannière de l'événement */}
            <div className="relative h-96 rounded-2xl overflow-hidden shadow-warm-lg">
                <AppImage
                    src={bannerImage}
                    alt={event.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                
                {/* Badge statut */}
                {event.status === 'ongoing' && (
                    <div className="absolute top-6 right-6 px-4 py-2 bg-brand-accent text-white rounded-full text-sm font-bold flex items-center gap-2">
                        <Icon name="StarIcon" size={16} variant="solid" />
                        En cours
                    </div>
                )}

                {/* Badge catégorie */}
                <div className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-sm text-text-primary rounded-full text-sm font-semibold">
                    {category}
                </div>

                {/* Titre et infos principales */}
                <div className="absolute bottom-0 left-0 right-0 p-8">
                    <h1 className="text-4xl lg:text-5xl font-headline font-bold text-white mb-4">
                        {event.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-white">
                        <div className="flex items-center gap-2">
                            <Icon name="CalendarIcon" size={20} />
                            <span className="font-medium">{formatDate(event.start_date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Icon name="ClockIcon" size={20} />
                            <span className="font-medium">{time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Icon name="MapPinIcon" size={20} />
                            <span className="font-medium">{location}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Colonne principale */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Description */}
                    <div className="bg-card rounded-xl shadow-warm-md p-6">
                        <h2 className="text-2xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                            <Icon name="DocumentTextIcon" size={24} className="text-brand-primary" />
                            Description
                        </h2>
                        <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                            {event.description || 'Aucune description disponible.'}
                        </p>
                    </div>

                    {/* Carte de localisation */}
                    <div className="bg-card rounded-xl shadow-warm-md p-6">
                        <h2 className="text-2xl font-headline font-bold text-text-primary mb-4 flex items-center gap-2">
                            <Icon name="MapIcon" size={24} className="text-brand-primary" />
                            Localisation
                        </h2>
                        {latitude && longitude ? (
                            <>
                                <div className="relative h-96 rounded-lg overflow-hidden bg-muted">
                                    {/* Carte Google Maps */}
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        frameBorder="0"
                                        style={{ border: 0 }}
                                        src={`https://www.google.com/maps?q=${latitude},${longitude}&hl=fr&z=14&output=embed`}
                                        allowFullScreen
                                    />
                                </div>
                                <div className="mt-4 flex items-start gap-3 p-4 bg-muted rounded-lg">
                                    <Icon name="MapPinIcon" size={20} className="text-brand-primary flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-text-primary">{location}</p>
                                        <a
                                            href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-brand-accent hover:underline flex items-center gap-1 mt-1"
                                        >
                                            Ouvrir dans Google Maps
                                            <Icon name="ArrowTopRightOnSquareIcon" size={14} />
                                        </a>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="relative h-96 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                                <div className="text-center p-8">
                                    <Icon name="MapPinIcon" size={48} className="text-text-secondary mx-auto mb-4" />
                                    <p className="text-text-primary font-semibold mb-2">Localisation non disponible</p>
                                    <p className="text-text-secondary text-sm">{location}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Colonne latérale */}
                <div className="space-y-6">
                    {/* Informations pratiques */}
                    <div className="bg-card rounded-xl shadow-warm-md p-6">
                        <h3 className="text-xl font-headline font-bold text-text-primary mb-4">
                            Informations pratiques
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-text-secondary mb-1">Date et heure</p>
                                <div className="flex items-center gap-2 text-text-primary">
                                    <Icon name="CalendarIcon" size={18} className="text-brand-primary" />
                                    <div>
                                        <p className="font-semibold">{formatDate(event.start_date)}</p>
                                        <p className="text-sm text-text-secondary">{time}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <p className="text-xs text-text-secondary mb-1">Organisateur</p>
                                <div className="flex items-center gap-2 text-text-primary">
                                    <Icon name="BuildingOfficeIcon" size={18} className="text-brand-primary" />
                                    <p className="font-semibold">{organizer}</p>
                                </div>
                            </div>

                            {event.end_date && (
                                <div className="pt-4 border-t border-border">
                                    <p className="text-xs text-text-secondary mb-1">Date de fin</p>
                                    <div className="flex items-center gap-2 text-text-primary">
                                        <Icon name="CalendarIcon" size={18} className="text-brand-primary" />
                                        <p className="font-semibold">{formatDate(event.end_date)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tags */}
                    {tags.length > 0 && (
                        <div className="bg-card rounded-xl shadow-warm-md p-6">
                            <h3 className="text-xl font-headline font-bold text-text-primary mb-4">
                                Tags
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tag: string, index: number) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1.5 bg-muted text-text-secondary text-sm rounded-full"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}