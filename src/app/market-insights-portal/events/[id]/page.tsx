import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import EventDetailsInteractive from './components/EventDetailsInteractive';

export const metadata: Metadata = {
    title: 'Détails de l\'événement - Clap Influence',
    description: 'Consultez les détails complets de cet événement',
};

export default async function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-20 pb-12 px-4 lg:px-8">
                <EventDetailsInteractive eventId={resolvedParams.id} />
            </main>
        </div>
    );
}