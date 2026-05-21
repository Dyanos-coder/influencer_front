'use client';

import { useState, useEffect } from 'react';
import InsightCard from './InsightCard';
import StatCard from './StatCard';
import CategoryFilter from './CategoryFilter';
import TrendChart from './TrendChart';
import ResourceCard from './ResourceCard';
import CaseStudyCard from './CaseStudyCard';
import SearchBar from './SearchBar';
import WebinarCard from './WebinarCard';
import Icon from '@/components/ui/AppIcon';

interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

interface Insight {
  id: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  image: string;
  alt: string;
  date: string;
  featured?: boolean;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  type: string;
  icon: string;
  downloadUrl: string;
  fileSize?: string;
}

interface CaseStudy {
  id: string;
  title: string;
  brand: string;
  influencer: string;
  results: {
    reach: string;
    engagement: string;
    roi: string;
  };
  image: string;
  alt: string;
}

interface Webinar {
  id: string;
  title: string;
  speaker: string;
  date: string;
  time: string;
  duration: string;
  attendees: number;
  isUpcoming: boolean;
}

export default function MarketInsightsInteractive() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'insights' | 'resources' | 'cases' | 'webinars'>('insights');

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const categories: Category[] = [
  { id: 'all', name: 'Tous', icon: 'Squares2X2Icon', count: 24 },
  { id: 'trends', name: 'Tendances', icon: 'ChartBarIcon', count: 8 },
  { id: 'best-practices', name: 'Meilleures Pratiques', icon: 'LightBulbIcon', count: 6 },
  { id: 'legal', name: 'Juridique', icon: 'ScaleIcon', count: 4 },
  { id: 'cultural', name: 'Culture', icon: 'GlobeAltIcon', count: 6 }];


  const insights: Insight[] = [
  {
    id: '1',
    title: "L'essor du Marketing d'Influence en Afrique de l'Ouest : Tendances 2026",
    description: "Découvrez comment le paysage du marketing d'influence évolue dans la région francophone, avec une croissance de 340% des investissements publicitaires sur les plateformes sociales.",
    category: 'Tendances',
    readTime: '8 min',
    image: "https://images.unsplash.com/photo-1657449723990-5499b8cf75f2",
    alt: 'Jeune femme africaine souriante utilisant un smartphone dans un café moderne avec ordinateur portable',
    date: '08 Jan 2026',
    featured: true
  },
  {
    id: '2',
    title: 'Guide Complet : Négocier des Partenariats Équitables',
    description: 'Les meilleures stratégies pour établir des accords gagnant-gagnant entre marques et influenceurs, incluant des modèles de contrats et grilles tarifaires.',
    category: 'Meilleures Pratiques',
    readTime: '12 min',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_139d45c67-1766844396733.png",
    alt: 'Équipe professionnelle diverse en réunion autour d\'une table avec documents et ordinateurs',
    date: '05 Jan 2026'
  },
  {
    id: '3',
    title: 'Cadre Juridique du Marketing d\'Influence au Bénin',
    description: 'Comprendre les obligations légales, les règles de transparence et les meilleures pratiques pour rester conforme aux régulations locales.',
    category: 'Juridique',
    readTime: '10 min',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1963801e7-1767193789547.png",
    alt: 'Avocat professionnel en costume consultant des documents juridiques dans un bureau moderne',
    date: '03 Jan 2026'
  },
  {
    id: '4',
    title: 'Sensibilité Culturelle dans les Campagnes : Guide Pratique',
    description: 'Comment créer des campagnes authentiques qui respectent les valeurs culturelles béninoises tout en atteignant vos objectifs marketing.',
    category: 'Culture',
    readTime: '7 min',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_151ba9a64-1767119429385.png",
    alt: 'Groupe de jeunes africains en tenue traditionnelle colorée célébrant lors d\'un événement culturel',
    date: '01 Jan 2026'
  },
  {
    id: '5',
    title: 'Optimisation du ROI : Métriques Essentielles à Suivre',
    description: 'Les indicateurs clés de performance qui comptent vraiment pour mesurer le succès de vos campagnes d\'influence.',
    category: 'Meilleures Pratiques',
    readTime: '9 min',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1608da274-1764671261525.png",
    alt: 'Graphiques et tableaux de données analytiques affichés sur écran d\'ordinateur avec statistiques de performance',
    date: '29 Déc 2025'
  },
  {
    id: '6',
    title: 'Micro-Influenceurs : Le Pouvoir de l\'Authenticité',
    description: 'Pourquoi les micro-influenceurs (5K-50K abonnés) génèrent souvent un meilleur engagement que les macro-influenceurs.',
    category: 'Tendances',
    readTime: '6 min',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1cbf2955b-1764705968076.png",
    alt: 'Jeune créateur de contenu africain filmant une vidéo avec smartphone sur trépied dans studio lumineux',
    date: '27 Déc 2025'
  }];


  const resources: Resource[] = [
  {
    id: '1',
    title: 'Modèle de Contrat Influenceur-Marque',
    description: 'Template juridique complet avec clauses de confidentialité, droits d\'utilisation et conditions de paiement.',
    type: 'PDF',
    icon: 'DocumentTextIcon',
    downloadUrl: '#',
    fileSize: '2.4 MB'
  },
  {
    id: '2',
    title: 'Grille Tarifaire 2026 - Marché Béninois',
    description: 'Tarifs moyens par type de contenu et taille d\'audience, basés sur 500+ campagnes analysées.',
    type: 'Excel',
    icon: 'TableCellsIcon',
    downloadUrl: '#',
    fileSize: '1.8 MB'
  },
  {
    id: '3',
    title: 'Checklist Lancement de Campagne',
    description: 'Liste complète des étapes à suivre pour garantir le succès de votre campagne d\'influence.',
    type: 'PDF',
    icon: 'ClipboardDocumentCheckIcon',
    downloadUrl: '#',
    fileSize: '850 KB'
  },
  {
    id: '4',
    title: 'Guide des Meilleures Pratiques Instagram',
    description: 'Stratégies éprouvées pour maximiser l\'engagement sur Instagram dans le contexte ouest-africain.',
    type: 'PDF',
    icon: 'BookOpenIcon',
    downloadUrl: '#',
    fileSize: '3.2 MB'
  }];


  const caseStudies: CaseStudy[] = [
  {
    id: '1',
    title: 'Campagne Beauté Locale : +450% de Ventes en 3 Mois',
    brand: 'BeautyBénin',
    influencer: 'Marie K.',
    results: {
      reach: '2.5M',
      engagement: '8.4%',
      roi: '450%'
    },
    image: "https://images.unsplash.com/photo-1588614054380-59163a4f9da3",
    alt: 'Femme africaine appliquant des produits de beauté devant miroir avec éclairage professionnel'
  },
  {
    id: '2',
    title: 'Lancement Produit Tech : Viralité en 48h',
    brand: 'TechCotonou',
    influencer: 'David A.',
    results: {
      reach: '1.8M',
      engagement: '12.1%',
      roi: '320%'
    },
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e0ef7cd3-1767354855764.png",
    alt: 'Homme africain présentant gadget technologique moderne dans environnement urbain contemporain'
  },
  {
    id: '3',
    title: 'Mode Africaine : Collaboration Internationale',
    brand: 'AfroStyle',
    influencer: 'Fatou S.',
    results: {
      reach: '3.2M',
      engagement: '9.7%',
      roi: '580%'
    },
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1aec25ea2-1763299469143.png",
    alt: 'Mannequin africaine en tenue traditionnelle moderne colorée posant dans studio photo professionnel'
  }];


  const webinars: Webinar[] = [
  {
    id: '1',
    title: 'Stratégies Avancées de Négociation avec les Marques',
    speaker: 'Sophie Mensah - Expert Marketing',
    date: '15 Jan 2026',
    time: '14:00 GMT',
    duration: '90 min',
    attendees: 234,
    isUpcoming: true
  },
  {
    id: '2',
    title: 'Créer du Contenu Viral : Secrets des Top Influenceurs',
    speaker: 'Jean-Paul Koffi - Créateur de Contenu',
    date: '22 Jan 2026',
    time: '16:00 GMT',
    duration: '60 min',
    attendees: 189,
    isUpcoming: true
  },
  {
    id: '3',
    title: 'Analytics & ROI : Mesurer l\'Impact de vos Campagnes',
    speaker: 'Aminata Diallo - Data Analyst',
    date: '20 Déc 2025',
    time: '15:00 GMT',
    duration: '75 min',
    attendees: 456,
    isUpcoming: false
  }];


  const chartData = [
  { month: 'Août', campaigns: 45, engagement: 6.2 },
  { month: 'Sept', campaigns: 52, engagement: 6.8 },
  { month: 'Oct', campaigns: 61, engagement: 7.1 },
  { month: 'Nov', campaigns: 58, engagement: 7.5 },
  { month: 'Déc', campaigns: 73, engagement: 8.2 },
  { month: 'Jan', campaigns: 89, engagement: 8.9 }];


  const filteredInsights = insights.filter((insight) => {
    const matchesCategory = activeCategory === 'all' || insight.category.toLowerCase().includes(activeCategory);
    const matchesSearch = insight.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    insight.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="pt-24 pb-16 px-4 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse space-y-8">
              <div className="h-12 bg-muted rounded w-1/3" />
              <div className="h-64 bg-muted rounded" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) =>
                <div key={i} className="h-48 bg-muted rounded" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>);

  }

  return (
    <div className="min-h-screen bg-background">
      <section className="pt-24 pb-12 px-4 lg:px-8 bg-gradient-to-br from-brand-primary/5 via-background to-brand-accent/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl lg:text-5xl font-headline font-bold text-text-primary mb-4">
              Portail d'Insights Marché
            </h1>
            <p className="text-lg text-text-secondary max-w-3xl mx-auto">
              Découvrez les tendances, meilleures pratiques et ressources pour exceller dans le marketing d'influence en Afrique de l'Ouest
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <StatCard
              icon="ChartBarIcon"
              label="Articles Publiés"
              value="124"
              trend="+12%"
              trendUp={true} />

            <StatCard
              icon="DocumentTextIcon"
              label="Ressources Téléchargeables"
              value="48"
              trend="+8%"
              trendUp={true} />

            <StatCard
              icon="AcademicCapIcon"
              label="Études de Cas"
              value="32"
              trend="+15%"
              trendUp={true} />

            <StatCard
              icon="VideoCameraIcon"
              label="Webinaires"
              value="16"
              trend="+6%"
              trendUp={true} />

          </div>

          <div className="mb-8">
            <SearchBar onSearch={setSearchQuery} />
          </div>
        </div>
      </section>

      <section className="py-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-4 mb-8 border-b border-border pb-4">
            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-cta font-bold transition-all ${
              activeTab === 'insights' ? 'bg-brand-accent text-brand-accent-foreground shadow-brand-lg' : 'bg-card text-text-primary border border-border hover:border-brand-accent'}`
              }>

              <Icon name="LightBulbIcon" size={20} variant={activeTab === 'insights' ? 'solid' : 'outline'} />
              Insights & Articles
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-cta font-bold transition-all ${
              activeTab === 'resources' ? 'bg-brand-accent text-brand-accent-foreground shadow-brand-lg' : 'bg-card text-text-primary border border-border hover:border-brand-accent'}`
              }>

              <Icon name="FolderIcon" size={20} variant={activeTab === 'resources' ? 'solid' : 'outline'} />
              Ressources
            </button>
            <button
              onClick={() => setActiveTab('cases')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-cta font-bold transition-all ${
              activeTab === 'cases' ? 'bg-brand-accent text-brand-accent-foreground shadow-brand-lg' : 'bg-card text-text-primary border border-border hover:border-brand-accent'}`
              }>

              <Icon name="ChartPieIcon" size={20} variant={activeTab === 'cases' ? 'solid' : 'outline'} />
              Études de Cas
            </button>
            <button
              onClick={() => setActiveTab('webinars')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-cta font-bold transition-all ${
              activeTab === 'webinars' ? 'bg-brand-accent text-brand-accent-foreground shadow-brand-lg' : 'bg-card text-text-primary border border-border hover:border-brand-accent'}`
              }>

              <Icon name="VideoCameraIcon" size={20} variant={activeTab === 'webinars' ? 'solid' : 'outline'} />
              Webinaires
            </button>
          </div>

          {activeTab === 'insights' &&
          <>
              <div className="mb-8">
                <CategoryFilter
                categories={categories}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory} />

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                {filteredInsights.map((insight) =>
              <InsightCard
                key={insight.id}
                {...insight}
                onClick={() => console.log('View insight:', insight.id)} />

              )}
              </div>

              <TrendChart data={chartData} />
            </>
          }

          {activeTab === 'resources' &&
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {resources.map((resource) =>
            <ResourceCard key={resource.id} {...resource} />
            )}
            </div>
          }

          {activeTab === 'cases' &&
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {caseStudies.map((caseStudy) =>
            <CaseStudyCard
              key={caseStudy.id}
              {...caseStudy}
              onClick={() => console.log('View case study:', caseStudy.id)} />

            )}
            </div>
          }

          {activeTab === 'webinars' &&
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {webinars.map((webinar) =>
            <WebinarCard
              key={webinar.id}
              {...webinar}
              onRegister={() => console.log('Register for webinar:', webinar.id)} />

            )}
            </div>
          }
        </div>
      </section>

      <section className="py-16 px-4 lg:px-8 bg-gradient-to-br from-brand-accent/10 to-brand-primary/10">
        <div className="max-w-4xl mx-auto text-center">
          <Icon name="BellAlertIcon" size={48} variant="solid" className="text-brand-accent mx-auto mb-6" />
          <h2 className="text-3xl font-headline font-bold text-text-primary mb-4">
            Restez Informé des Dernières Tendances
          </h2>
          <p className="text-lg text-text-secondary mb-8">
            Recevez notre newsletter hebdomadaire avec les insights exclusifs, études de cas et opportunités de formation
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Votre adresse email"
              className="flex-1 px-4 py-3 bg-card border border-border rounded-lg text-sm font-body text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent" />

            <button className="px-8 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg hover:scale-105 transition-all whitespace-nowrap">
              S'abonner
            </button>
          </div>
        </div>
      </section>
    </div>);

}