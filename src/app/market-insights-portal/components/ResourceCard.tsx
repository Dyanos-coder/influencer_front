import Icon from '@/components/ui/AppIcon';

interface ResourceCardProps {
  title: string;
  description: string;
  type: string;
  icon: string;
  downloadUrl: string;
  fileSize?: string;
}

export default function ResourceCard({ title, description, type, icon, downloadUrl, fileSize }: ResourceCardProps) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border hover:shadow-warm-lg transition-all group">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-brand-primary/10 rounded-lg flex-shrink-0">
          <Icon name={icon as any} size={24} variant="solid" className="text-brand-primary" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-1 bg-muted text-text-secondary text-xs font-cta font-medium rounded">
              {type}
            </span>
            {fileSize && (
              <span className="text-xs text-text-secondary">
                {fileSize}
              </span>
            )}
          </div>
          
          <h4 className="text-base font-headline font-bold text-text-primary mb-2 group-hover:text-brand-accent transition-colors">
            {title}
          </h4>
          
          <p className="text-sm text-text-secondary mb-4 line-clamp-2">
            {description}
          </p>
          
          <button 
            onClick={() => window.open(downloadUrl, '_blank')}
            className="flex items-center gap-2 text-sm font-cta font-medium text-brand-accent hover:gap-3 transition-all"
          >
            <Icon name="ArrowDownTrayIcon" size={16} variant="outline" />
            Télécharger
          </button>
        </div>
      </div>
    </div>
  );
}