import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import CampaignsInteractive from './components/CampaignsInteractive';

export const metadata: Metadata = {
    title: 'Campagnes Disponibles - Clap Influence',
    description: 'Découvrez et postulez aux campagnes disponibles. Trouvez des opportunités de collaboration avec des marques.',
};

export default function CampaignsPage() {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="pt-20 pb-12 px-4 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary mb-2">
                            Campagnes Disponibles
                        </h1>
                        <p className="text-base lg:text-lg font-body text-text-secondary">
                            Découvrez les opportunités de collaboration et postulez aux campagnes qui vous correspondent
                        </p>
                    </div>
                    <CampaignsInteractive />
                </div>
            </main>
        </div>
    );
}