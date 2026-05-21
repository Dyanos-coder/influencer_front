import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

interface TrustIndicatorsProps {
  className?: string;
}

interface SecurityBadge {
  id: number;
  name: string;
  description: string;
  icon: string;
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  content: string;
  image: string;
  alt: string;
  rating: number;
}

interface Partner {
  id: number;
  name: string;
  logo: string;
  alt: string;
}

const TrustIndicators = ({ className = '' }: TrustIndicatorsProps) => {



  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Kofi Asante",
      role: "Marketing Director",
      company: "Benin Fashion House",
      content: "Clap Influence a transformé notre stratégie marketing. Nous avons trouvé des influenceurs authentiques qui ont vraiment compris nos valeurs et livré des résultats exceptionnels. Notre ROI a augmenté de 340% en seulement trois mois.",
      image: "https://img.rocket.new/generatedImages/rocket_gen_img_11d8f0cfb-1763294127372.png",
      alt: "Professional African man in business suit smiling confidently in modern office",
      rating: 5
    },
    {
      id: 2,
      name: "Aminata Diallo",
      role: "Content Creator",
      company: "Fashion & Lifestyle Influencer",
      content: "This platform changed my life. I went from struggling to monetize my content to earning a sustainable income. The brands I work with now are professional, and the payment process is seamless.",
      image: "https://img.rocket.new/generatedImages/rocket_gen_img_1da2ecebc-1763295630273.png",
      alt: "Young African woman with natural hair wearing elegant jewelry and smiling warmly",
      rating: 5
    },
    {
      id: 3,
      name: "Jean-Baptiste Kone",
      role: "Agency Owner",
      company: "West Africa Digital",
      content: "Managing campaigns for multiple clients has never been easier. The analytics and reporting tools help us demonstrate clear value to our clients, and the influencer quality is consistently high.",
      image: "https://img.rocket.new/generatedImages/rocket_gen_img_15300ee30-1763295901778.png",
      alt: "Confident African businessman with beard wearing casual shirt in creative workspace",
      rating: 5
    }];


  const partners: Partner[] = [
    {
      id: 1,
      name: "Benin Chamber of Commerce",
      logo: "https://img.rocket.new/generatedImages/rocket_gen_img_11963f5f6-1768122799642.png",
      alt: "Official logo of Benin Chamber of Commerce with traditional African design elements"
    },
    {
      id: 2,
      name: "West Africa Tech Hub",
      logo: "https://img.rocket.new/generatedImages/rocket_gen_img_117b66fb4-1765024967368.png",
      alt: "Modern tech hub logo with geometric African-inspired patterns"
    },
    {
      id: 3,
      name: "Francophone Business Network",
      logo: "https://img.rocket.new/generatedImages/rocket_gen_img_135686e0e-1768122800334.png",
      alt: "Professional business network logo featuring French and African cultural symbols"
    }];





  return (
    <section className={`py-20 bg-card ${className}`}>
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold text-text-primary">
            Trusted by Thousands Across West Africa
          </h2>
          <p className="text-lg text-text-secondary max-w-3xl mx-auto">
            Our commitment to security, transparency, and results has made us the preferred
            platform for influencer marketing in the francophone African market.
          </p>
        </div>



        {/* Testimonials */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-text-primary text-center mb-12">
            What Our Users Say
          </h3>
          <div className="grid lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) =>
              <div
                key={testimonial.id}
                className="bg-background rounded-2xl p-8 shadow-lg border border-border">

                <div className="space-y-6">
                  {/* Rating */}
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, index) =>
                      <Icon key={index} name="StarIcon" size={20} className="text-warning" variant="solid" />
                    )}
                  </div>

                  {/* Content */}
                  <p className="text-text-primary leading-relaxed italic">
                    "{testimonial.content}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                      <AppImage
                        src={testimonial.image}
                        alt={testimonial.alt}
                        className="w-full h-full object-cover" />

                    </div>
                    <div>
                      <div className="font-bold text-text-primary">{testimonial.name}</div>
                      <div className="text-sm text-text-secondary">
                        {testimonial.role} at {testimonial.company}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Partners */}
        <div className="text-center">
          <h3 className="text-xl font-bold text-text-primary mb-8">
            Trusted Partners & Supporters
          </h3>
          <div className="grid md:grid-cols-3 gap-8 items-center opacity-60">
            {partners.map((partner) =>
              <div key={partner.id} className="flex items-center justify-center">
                <div className="w-32 h-20 relative grayscale hover:grayscale-0 transition-all duration-300">
                  <AppImage
                    src={partner.logo}
                    alt={partner.alt}
                    className="w-full h-full object-contain" />

                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>);

};

export default TrustIndicators;