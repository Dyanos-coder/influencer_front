'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import CountrySelect from '@/components/ui/CountrySelect';
import { campaignService } from '@/services/campaignService';

interface Event {
    id: number | string;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    location?: string;
    company_id: number;
    company_name?: string;
    organizer?: string;
    budget?: number;
    campaign_data?: any;
    status: string;
}

export default function EventsInteractive() {
    const [events, setEvents] = useState<Event[]>([]);
    const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCountry, setSelectedCountry] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Récupérer les campagnes de type événement
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                // Utiliser la route spécifique pour les événements
                const eventCampaigns = await campaignService.getEventCampaigns();
                setEvents(eventCampaigns);
                setFilteredEvents(eventCampaigns);
            } catch (error) {
                console.error('Erreur lors du chargement des événements:', error);
                // En cas d'erreur, afficher un tableau vide
                setEvents([]);
                setFilteredEvents([]);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    // Filtrer par pays et recherche
    useEffect(() => {
        let filtered = [...events];

        // Filtrer par pays
        if (selectedCountry) {
            filtered = filtered.filter(event => {
                const eventData = typeof event.campaign_data === 'string' 
                    ? JSON.parse(event.campaign_data) 
                    : event.campaign_data || {};
                const eventCountry = eventData.country || eventData.location || event.location || '';
                return eventCountry.toLowerCase().includes(selectedCountry.toLowerCase());
            });
        }

        // Filtrer par recherche
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(event => 
                event.title.toLowerCase().includes(query) ||
                event.description?.toLowerCase().includes(query)
            );
        }

        setFilteredEvents(filtered);
    }, [selectedCountry, searchQuery, events]);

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

    const extractEventDetails = (event: Event) => {
        const eventData = typeof event.campaign_data === 'string' 
            ? JSON.parse(event.campaign_data) 
            : event.campaign_data || {};

        return {
            image: eventData.bannerImage || eventData.image || eventData.coverImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
            time: eventData.time || '09:00',
            location: eventData.location || event.location || 'Bénin',
            organizer: event.company_name || eventData.organizer || eventData.companyName || 'Organisateur',
            category: eventData.category || 'Événement',
            attendees: eventData.attendees || 0,
            maxAttendees: eventData.maxAttendees || 100,
            price: event.budget || 0,
            isFeatured: event.status === 'ongoing' || false,
            tags: eventData.tags || [],
            country: eventData.country || 'Bénin'
        };
    };

    const getAttendancePercentage = (attendees: number, max: number) => {
        if (max === 0) return 0;
        return Math.round((attendees / max) * 100);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-text-secondary">Chargement des événements...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Filters & View Controls */}
            <div className="bg-card rounded-xl shadow-warm-md p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Recherche */}
                    <div className="flex-1 max-w-md">
                        <div className="relative">
                            <Icon 
                                name="MagnifyingGlassIcon" 
                                size={20} 
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" 
                            />
                            <input
                                type="text"
                                placeholder="Rechercher un événement..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent text-text-primary"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Tri par pays */}
                        <div className="flex items-center gap-2 min-w-[250px]">
                            <Icon name="MapPinIcon" size={18} className="text-text-secondary flex-shrink-0" />
                            <CountrySelect
                                value={selectedCountry}
                                onChange={setSelectedCountry}
                                placeholder="Tous les pays"
                            />
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-brand-accent text-white' : 'bg-muted hover:bg-brand-accent/10'
                                    }`}
                            >
                                <Icon name="Squares2X2Icon" size={20} variant={viewMode === 'grid' ? 'solid' : 'outline'} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-brand-accent text-white' : 'bg-muted hover:bg-brand-accent/10'
                                    }`}
                            >
                                <Icon name="ListBulletIcon" size={20} variant={viewMode === 'list' ? 'solid' : 'outline'} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary">
                    {filteredEvents.length} événement(s) disponible(s)
                </p>
            </div>

            {/* Events Grid/List */}
            <div className={`grid gap-6 ${viewMode === 'grid'
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1'
                }`}>
                {filteredEvents.map((event) => {
                    const details = extractEventDetails(event);
                    
                    return (
                        <div
                            key={event.id}
                            className={`group bg-card rounded-xl shadow-warm-md hover:shadow-warm-lg transition-all duration-300 overflow-hidden ${details.isFeatured ? 'ring-2 ring-brand-accent' : ''
                                }`}
                        >
                            {/* Event Image */}
                            <div className="relative h-48 overflow-hidden">
                                <AppImage
                                    src={details.image}
                                    alt={event.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                                {/* Featured Badge */}
                                {details.isFeatured && (
                                    <div className="absolute top-3 right-3 px-3 py-1 bg-brand-accent text-white rounded-full text-xs font-bold flex items-center gap-1">
                                        <Icon name="StarIcon" size={14} variant="solid" />
                                        En cours
                                    </div>
                                )}

                                {/* Category Badge */}
                                <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-text-primary rounded-full text-xs font-semibold">
                                    {details.category}
                                </div>

                                {/* Date Overlay */}
                                <div className="absolute bottom-3 left-3 bg-white rounded-lg px-3 py-2 shadow-lg">
                                    <p className="text-2xl font-headline font-bold text-brand-accent leading-none">
                                        {event.start_date ? new Date(event.start_date).getDate() : '--'}
                                    </p>
                                    <p className="text-xs text-text-secondary uppercase">
                                        {event.start_date ? new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(new Date(event.start_date)) : ''}
                                    </p>
                                </div>
                            </div>

                            {/* Event Content */}
                            <div className="p-5">
                                <h3 className="font-headline font-bold text-text-primary text-lg mb-2 line-clamp-2 group-hover:text-brand-accent transition-colors">
                                    {event.title}
                                </h3>

                                <p className="text-sm text-text-secondary mb-4 line-clamp-2">
                                    {event.description}
                                </p>

                                {/* Event Details */}
                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Icon name="ClockIcon" size={16} className="text-brand-primary" />
                                        <span>{details.time}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Icon name="MapPinIcon" size={16} className="text-brand-primary" />
                                        <span>{details.location}</span>
                                    </div>
                                </div>

                                {/* Tags */}
                                {details.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {details.tags.slice(0, 3).map((tag: string, index: number) => (
                                            <span
                                                key={index}
                                                className="px-2 py-1 bg-muted text-text-secondary text-xs rounded-full"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-4 border-t border-border">
                                    <button 
                                        onClick={() => window.location.href = `/market-insights-portal/events/${event.id}`}
                                        className="w-full px-4 py-2 bg-brand-accent text-white rounded-lg font-bold hover:shadow-brand-lg transition-all flex items-center justify-center gap-2"
                                    >
                                        <Icon name="EyeIcon" size={18} />
                                        Voir détails
                                    </button>
                                </div>

                                {/* Organizer */}
                                <div className="mt-3 pt-3 border-t border-border">
                                    <p className="text-xs text-text-secondary">
                                        Organisé par <span className="font-semibold text-text-primary">{details.organizer}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {filteredEvents.length === 0 && (
                <div className="text-center py-16 bg-card rounded-xl">
                    <Icon name="CalendarIcon" size={64} variant="outline" className="text-text-secondary mx-auto mb-4" />
                    <h3 className="text-xl font-headline font-bold text-text-primary mb-2">
                        Aucun événement trouvé
                    </h3>
                    <p className="text-text-secondary">
                        Aucun événement pour cette catégorie pour le moment. Revenez bientôt !
                    </p>
                </div>
            )}
        </div>
    );
}