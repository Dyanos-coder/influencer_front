import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface InsightCardProps {
  title: string;
  description: string;
  category: string;
  readTime: string;
  image: string;
  alt: string;
  date: string;
  featured?: boolean;
  onClick: () => void;
}

export default function InsightCard({
  title,
  description,
  category,
  readTime,
  image,
  alt,
  date,
  featured = false,
  onClick
}: InsightCardProps) {
  return (
    <article 
      onClick={onClick}
      className={`group cursor-pointer bg-card rounded-xl overflow-hidden border border-border hover:shadow-warm-lg transition-all duration-300 ${featured ? 'lg:col-span-2' : ''}`}
    >
      <div className={`relative ${featured ? 'h-80' : 'h-48'} overflow-hidden`}>
        <AppImage
          src={image}
          alt={alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-brand-accent text-brand-accent-foreground text-xs font-cta font-bold rounded-full">
            {category}
          </span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-center gap-4 text-xs text-text-secondary mb-3">
          <span className="flex items-center gap-1">
            <Icon name="CalendarIcon" size={16} variant="outline" />
            {date}
          </span>
          <span className="flex items-center gap-1">
            <Icon name="ClockIcon" size={16} variant="outline" />
            {readTime}
          </span>
        </div>
        
        <h3 className="text-xl font-headline font-bold text-text-primary mb-2 group-hover:text-brand-accent transition-colors line-clamp-2">
          {title}
        </h3>
        
        <p className="text-sm text-text-secondary line-clamp-3 mb-4">
          {description}
        </p>
        
        <button className="flex items-center gap-2 text-sm font-cta font-medium text-brand-accent hover:gap-3 transition-all">
          Lire la suite
          <Icon name="ArrowRightIcon" size={16} variant="outline" />
        </button>
      </div>
    </article>
  );
}