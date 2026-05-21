import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';
import Link from 'next/link';

interface FeaturedInfluencersProps {
  className?: string;
}

interface Influencer {
  id: number;
  name: string;
  niche: string;
  followers: string;
  engagementRate: string;
  location: string;
  image: string;
  alt: string;
  verified: boolean;
  languages: string[];
  recentCampaigns: number;
}

const FeaturedInfluencers = ({ className = '' }: FeaturedInfluencersProps) => {
  const featuredInfluencers: Influencer[] = [
  {
    id: 1,
    name: "Adjoa Mensah",
    niche: "Fashion & Lifestyle",
    followers: "125K",
    engagementRate: "8.5%",
    location: "Cotonou, Benin",
    image: "https://images.unsplash.com/photo-1605597208879-d77918168012",
    alt: "Elegant African woman with braided hair wearing gold jewelry and traditional print dress",
    verified: true,
    languages: ["French", "Fon"],
    recentCampaigns: 12
  },
  {
    id: 2,
    name: "Ibrahim Traore",
    niche: "Technology",
    followers: "89K",
    engagementRate: "12.3%",
    location: "Porto-Novo, Benin",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_14a3645c0-1763296944878.png",
    alt: "Professional African man in modern workspace wearing casual shirt and headphones",
    verified: true,
    languages: ["French", "English"],
    recentCampaigns: 8
  },
  {
    id: 3,
    name: "Mariam Kone",
    niche: "Food & Culture",
    followers: "67K",
    engagementRate: "15.7%",
    location: "Parakou, Benin",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_18f4775f7-1767751302904.png",
    alt: "Smiling African woman in colorful headwrap preparing traditional food in kitchen",
    verified: true,
    languages: ["French", "Yoruba"],
    recentCampaigns: 15
  },
  {
    id: 4,
    name: "Sekou Diallo",
    niche: "Fitness & Health",
    followers: "156K",
    engagementRate: "9.8%",
    location: "Abomey, Benin",
    image: "https://images.unsplash.com/photo-1579758629938-03607ccdbaba",
    alt: "Athletic African man in gym setting wearing workout clothes and holding water bottle",
    verified: true,
    languages: ["French", "English"],
    recentCampaigns: 10
  },
  {
    id: 5,
    name: "Fatima Ouedraogo",
    niche: "Beauty & Skincare",
    followers: "203K",
    engagementRate: "11.2%",
    location: "Natitingou, Benin",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1641f03a3-1763295631311.png",
    alt: "Beautiful African woman with natural hair applying skincare product with gentle smile",
    verified: true,
    languages: ["French", "Dendi"],
    recentCampaigns: 18
  },
  {
    id: 6,
    name: "Kwame Asante",
    niche: "Business & Finance",
    followers: "94K",
    engagementRate: "7.9%",
    location: "Bohicon, Benin",
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_170ef87aa-1763293904796.png",
    alt: "Confident African businessman in formal suit standing in modern office building",
    verified: true,
    languages: ["French", "English"],
    recentCampaigns: 6
  }];


  return (
    <section className={`py-20 bg-muted ${className}`}>
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold text-text-primary">
            Rencontrez Nos Meilleurs Influenceurs
          </h2>
          <p className="text-lg text-text-secondary max-w-3xl mx-auto">
            Découvrez des voix authentiques de toute l'Afrique de l'Ouest qui sont prêtes à amplifier votre marque 
            avec une expertise culturelle et un engagement authentique.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {featuredInfluencers.map((influencer) =>
          <div
            key={influencer.id}
            className="bg-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-border group">

              <div className="space-y-4">
                {/* Profile Header */}
                <div className="flex items-start space-x-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full overflow-hidden">
                      <AppImage
                      src={influencer.image}
                      alt={influencer.alt}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />

                    </div>
                    {influencer.verified &&
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-accent rounded-full flex items-center justify-center">
                        <Icon name="CheckIcon" size={14} className="text-white" />
                      </div>
                  }
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-text-primary text-lg">{influencer.name}</h3>
                    <p className="text-brand-primary font-medium">{influencer.niche}</p>
                    <p className="text-sm text-text-secondary flex items-center">
                      <Icon name="MapPinIcon" size={14} className="mr-1" />
                      {influencer.location}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-border">
                  <div className="text-center">
                    <div className="text-xl font-bold text-brand-primary">{influencer.followers}</div>
                    <div className="text-xs text-text-secondary">Abonnés</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-brand-accent">{influencer.engagementRate}</div>
                    <div className="text-xs text-text-secondary">Engagement</div>
                  </div>
                </div>

                {/* Languages */}
                <div className="space-y-2">
                  <div className="text-sm font-medium text-text-primary">Langues :</div>
                  <div className="flex flex-wrap gap-2">
                    {influencer.languages.map((language, index) =>
                  <span
                    key={index}
                    className="px-2 py-1 bg-muted text-text-secondary text-xs rounded-full">

                        {language}
                      </span>
                  )}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Campagnes récentes :</span>
                  <span className="font-medium text-brand-primary">{influencer.recentCampaigns}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/influencer-discovery-engine"
            className="inline-flex items-center px-8 py-4 bg-brand-primary text-white rounded-lg text-lg font-bold hover:shadow-lg hover:scale-105 transition-all duration-200">

            <Icon name="MagnifyingGlassIcon" size={24} className="mr-3" />
            Découvrez Plus d'Influenceurs
          </Link>
        </div>
      </div>
    </section>);

};

export default FeaturedInfluencers;