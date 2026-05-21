import { useState } from 'react';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface CampaignTemplateCardProps {
  template: {
    id: string;
    name: string;
    description: string;
    category: string;
    image: string;
    alt: string;
    estimatedBudget: string;
    duration: string;
    difficulty: string;
  };
  onSelect: (templateId: string) => void;
}

export default function CampaignTemplateCard({ template, onSelect }: CampaignTemplateCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden hover:shadow-warm-lg transition-all duration-200 group">
      <div className="relative h-48 overflow-hidden">
        <AppImage
          src={template.image}
          alt={template.alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3 bg-brand-primary text-brand-primary-foreground px-3 py-1 rounded-full text-xs font-cta font-bold">
          {template.category}
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-headline font-bold text-text-primary flex-1">
            {template.name}
          </h3>
          <button
            onMouseEnter={() => setShowDetails(true)}
            onMouseLeave={() => setShowDetails(false)}
            className="p-1 hover:bg-muted rounded-full transition-colors relative"
          >
            <Icon name="InformationCircleIcon" size={20} className="text-brand-primary" />
            {showDetails && (
              <div className="absolute right-0 top-8 w-64 bg-card border border-border rounded-lg shadow-warm-lg p-4 z-10 text-left">
                <h4 className="font-bold text-text-primary text-sm mb-2">Détails du Template</h4>
                <p className="text-xs text-text-secondary mb-3">{template.description}</p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Durée:</span>
                    <span className="font-semibold text-text-primary">{template.duration}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">Difficulté:</span>
                    <span className="font-semibold text-text-primary">{template.difficulty}</span>
                  </div>
                </div>
              </div>
            )}
          </button>
        </div>
        <p className="text-sm text-text-secondary mb-4 line-clamp-2">
          {template.description}
        </p>
        
        <div className="flex items-center gap-4 mb-4 text-xs text-text-secondary">
          <div className="flex items-center gap-1">
            <Icon name="ClockIcon" size={16} variant="outline" />
            <span>{template.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <Icon name="ChartBarIcon" size={16} variant="outline" />
            <span>{template.difficulty}</span>
          </div>
        </div>
        
        <button
          onClick={() => onSelect(template.id)}
          className="w-full px-4 py-2 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Icon name="PlusCircleIcon" size={18} variant="solid" />
          <span>Utiliser ce Template</span>
        </button>
      </div>
    </div>
  );
}