'use client';

import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

export default function EventsPreview() {
    const router = useRouter();

    const featuredEvents = [
        {
            id: '1',
            title: 'Festival de la Mode Africaine 2024',
            date: '2024-03-15',
            time: '14:00',
            location: 'Centre Culturel de Cotonou',
            category: 'Mode',
            image: 'https://images.unsplash.com/photo-1558769132-cb1aea3c75d1?w=800',
            price: 5000,
            attendees: 245,
            maxAttendees: 500,
        },
        {
            id: '2',
            title: 'Tech Innovation Summit Benin',
            date: '2024-03-20',
            time: '09:00',
            location: 'Hôtel du Port, Cotonou',
            category: 'Technologie',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
            price: 10000,
            attendees: 180,
            maxAttendees: 300,
        },
        {
            id: '4',
            title: 'Food Festival Cotonou',
            date: '2024-04-01',
            time: '11:00',
            location: 'Place de l\'Étoile Rouge',
            category: 'Gastronomie',
            image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
            price: 2000,
            attendees: 350,
            maxAttendees: 600,
        },
    ];

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
        }).format(date);
    };

    return (
        <section className="py-20 bg-muted/30">
            <div className="max-w-7xl mx-auto px-4 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent/10 text-brand-accent rounded-full mb-4">
                        <Icon name="CalendarIcon" size={20} />
                        <span className="text-sm font-semibold">Événements en Cours</span>
                    </div>
                    <h2 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-4">
                        Participez aux Événements
                    </h2>
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                        Découvrez les événements et campagnes événementielles qui se déroulent actuellement au Bénin
                    </p>
                </div>

                {/* Events Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    {featuredEvents.map((event) => (
                        <div
                            key={event.id}
                            className="group bg-card rounded-xl shadow-warm-md hover:shadow-warm-lg transition-all duration-300 overflow-hidden cursor-pointer"
                            onClick={() => router.push('/market-insights-portal')}
                        >
                            {/* Event Image */}
                            <div className="relative h-48 overflow-hidden">
                                <AppImage
                                    src={event.image}
                                    alt={event.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                                {/* Category Badge */}
                                <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-text-primary rounded-full text-xs font-semibold">
                                    {event.category}
                                </div>

                                {/* Date Badge */}
                                <div className="absolute bottom-3 left-3 bg-white rounded-lg px-3 py-2 shadow-lg">
                                    <p className="text-2xl font-headline font-bold text-brand-accent leading-none">
                                        {new Date(event.date).getDate()}
                                    </p>
                                    <p className="text-xs text-text-secondary uppercase">
                                        {new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(new Date(event.date))}
                                    </p>
                                </div>
                            </div>

                            {/* Event Content */}
                            <div className="p-5">
                                <h3 className="font-headline font-bold text-text-primary text-lg mb-3 line-clamp-2 group-hover:text-brand-accent transition-colors">
                                    {event.title}
                                </h3>

                                {/* Event Details */}
                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Icon name="ClockIcon" size={16} className="text-brand-primary" />
                                        <span>{event.time}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Icon name="MapPinIcon" size={16} className="text-brand-primary" />
                                        <span className="line-clamp-1">{event.location}</span>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-4 border-t border-border">
                                    <div>
                                        <p className="text-xs text-text-secondary mb-1">À partir de</p>
                                        <p className="text-lg font-headline font-bold text-brand-primary">
                                            {event.price.toLocaleString('fr-FR')} XOF
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1 text-text-secondary text-sm">
                                        <Icon name="UserGroupIcon" size={16} />
                                        <span>{event.attendees}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* CTA Button */}
                <div className="text-center">
                    <button
                        onClick={() => router.push('/market-insights-portal')}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-brand-accent text-white rounded-lg font-bold text-lg hover:shadow-brand-lg hover:scale-105 transition-all duration-200"
                    >
                        <Icon name="CalendarIcon" size={24} />
                        <span>Explorer plus d'événements</span>
                        <Icon name="ArrowRightIcon" size={20} />
                    </button>
                </div>
            </div>
        </section>
    );
}