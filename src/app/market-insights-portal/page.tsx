import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import EventsInteractive from './components/EventsInteractive';

export const metadata: Metadata = {
  title: 'Événements - Clap Influence',
  description: 'Découvrez tous les événements et campagnes événementielles disponibles sur Clap Influence. Participez aux événements locaux et collaborez avec des marques.',
};

export default function EventsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 pb-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-2">
              Événements
            </h1>
            <p className="text-base lg:text-lg font-body text-text-secondary">
              Découvrez et participez aux événements 
            </p>
          </div>
          <EventsInteractive />
        </div>
      </main>
    </div>
  );
}