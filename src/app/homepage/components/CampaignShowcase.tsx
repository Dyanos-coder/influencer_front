import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';
import Link from 'next/link';

interface CampaignShowcaseProps {
  className?: string;
}

interface Campaign {
  id: number;
  title: string;
  brand: string;
  influencer: string;
  category: string;
  reach: string;
  engagement: string;
  roi: string;
  image: string;
  alt: string;
  duration: string;
  status: 'completed' | 'active' | 'upcoming';
  results: {
    impressions: string;
    clicks: string;
    conversions: string;
  };
}

const CampaignShowcase = ({ className = '' }: CampaignShowcaseProps) => {
  const recentCampaigns: Campaign[] = [
  {
    id: 1,
    title: "Authentic African Fashion Week",
    brand: "Afrique Couture",
    influencer: "Adjoa Mensah",
    category: "Fashion",
    reach: "2.5M",
    engagement: "18.7%",
    roi: "425%",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1622b15bd-1764759257810.png",
    alt: "Colorful African fashion show with models wearing traditional and modern designs on runway",
    duration: "14 days",
    status: "completed",
    results: {
      impressions: "2.5M",
      clicks: "467K",
      conversions: "12.3K"
    }
  },
  {
    id: 2,
    title: "Tech Innovation Summit",
    brand: "BeninTech Hub",
    influencer: "Ibrahim Traore",
    category: "Technology",
    reach: "1.8M",
    engagement: "22.1%",
    roi: "380%",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1d002e7dd-1767999994717.png",
    alt: "Modern tech conference with African professionals networking and discussing innovation",
    duration: "7 days",
    status: "completed",
    results: {
      impressions: "1.8M",
      clicks: "398K",
      conversions: "8.9K"
    }
  },
  {
    id: 3,
    title: "Traditional Cuisine Festival",
    brand: "Saveurs d'Afrique",
    influencer: "Mariam Kone",
    category: "Food & Culture",
    reach: "3.2M",
    engagement: "31.5%",
    roi: "520%",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_141b4e17e-1767796701566.png",
    alt: "Colorful display of traditional African dishes and spices at outdoor food festival",
    duration: "21 days",
    status: "active",
    results: {
      impressions: "3.2M",
      clicks: "1.01M",
      conversions: "18.7K"
    }
  }];


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success bg-success bg-opacity-10';
      case 'active':
        return 'text-brand-accent bg-brand-accent bg-opacity-10';
      case 'upcoming':
        return 'text-warning bg-warning bg-opacity-10';
      default:
        return 'text-text-secondary bg-muted';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Terminée';
      case 'active':
        return 'Active';
      case 'upcoming':
        return 'À venir';
      default:
        return 'Inconnu';
    }
  };

  return (
    <section className={`py-20 bg-background ${className}`}>
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold text-text-primary">
            Histoires de Succès en Action
          </h2>
          <p className="text-lg text-text-secondary max-w-3xl mx-auto">
            Voyez comment notre plateforme a aidé les marques et les influenceurs à créer des partenariats significatifs 
            qui génèrent de vrais résultats et un engagement authentique à travers l'Afrique de l'Ouest.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {recentCampaigns.map((campaign) =>
          <div
            key={campaign.id}
            className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border">

              {/* Campaign Image */}
              <div className="relative h-48 overflow-hidden">
                <AppImage
                src={campaign.image}
                alt={campaign.alt}
                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300" />

                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                    {getStatusText(campaign.status)}
                  </span>
                </div>
              </div>

              {/* Campaign Content */}
              <div className="p-6 space-y-4">
                {/* Header */}
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-text-primary line-clamp-2">
                    {campaign.title}
                  </h3>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-brand-primary font-medium">{campaign.brand}</span>
                    <span className="text-text-secondary">{campaign.category}</span>
                  </div>
                </div>

                {/* Influencer */}
                <div className="flex items-center space-x-2 text-sm">
                  <Icon name="UserIcon" size={16} className="text-text-secondary" />
                  <span className="text-text-primary">by {campaign.influencer}</span>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-border">
                  <div className="text-center">
                    <div className="text-lg font-bold text-brand-primary">{campaign.reach}</div>
                    <div className="text-xs text-text-secondary">Portée</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-brand-accent">{campaign.engagement}</div>
                    <div className="text-xs text-text-secondary">Engagement</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-success">{campaign.roi}</div>
                    <div className="text-xs text-text-secondary">ROI</div>
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-text-primary">Résultats de la Campagne :</h4>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-medium text-text-primary">{campaign.results.impressions}</div>
                      <div className="text-text-secondary">Impressions</div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-medium text-text-primary">{campaign.results.clicks}</div>
                      <div className="text-text-secondary">Clics</div>
                    </div>
                    <div className="text-center p-2 bg-muted rounded">
                      <div className="font-medium text-text-primary">{campaign.results.conversions}</div>
                      <div className="text-text-secondary">Conversions</div>
                    </div>
                  </div>
                </div>

                {/* Duration */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Durée :</span>
                  <span className="font-medium text-text-primary">{campaign.duration}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/campaign-creation-studio"
            className="inline-flex items-center px-8 py-4 bg-brand-accent text-brand-accent-foreground rounded-lg text-lg font-bold hover:shadow-lg hover:scale-105 transition-all duration-200">

            <Icon name="PlusCircleIcon" size={24} className="mr-3" />
            Créez Votre Campagne
          </Link>
        </div>
      </div>
    </section>);

};

export default CampaignShowcase;