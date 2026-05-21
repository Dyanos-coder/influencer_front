import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import DiscoveryInteractive from './components/DiscoveryInteractive';

export const metadata: Metadata = {
  title: 'Moteur de Découverte - Clap Influence',
  description: 'Découvrez et connectez-vous avec les meilleurs influenceurs du Bénin. Recherchez par niche, audience, engagement et localisation pour trouver le partenaire idéal pour votre campagne marketing.',
};

export default function InfluencerDiscoveryPage() {
  return (
    <>
      <Header />
      <DiscoveryInteractive />
    </>
  );
}