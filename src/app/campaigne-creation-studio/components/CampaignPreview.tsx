import Icon from '@/components/ui/AppIcon';

interface CampaignPreviewProps {
  campaign: {
    name: string;
    objective: string;
    targetAudience: string;
    description: string;
    deliverables: string;
    requirements: string;
    totalBudget: number;
    influencerCount?: number;
    bannerImage?: string;
    milestones: Array<{
      id: string;
      title: string;
      date: string;
      status: string;
    }>;
    // Template info
    templateName?: string;
    location?: string;
    eventDate?: string;
    productName?: string;
    launchDate?: string;
    startDate?: string;
    endDate?: string;
  };
  onPublish: () => void;
}

export default function CampaignPreview({ campaign, onPublish }: CampaignPreviewProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
          <Icon name="DocumentCheckIcon" size={20} variant="solid" className="text-success" />
        </div>
        <div>
          <h3 className="text-lg font-headline font-bold text-text-primary">Récapitulatif de la Campagne</h3>
          <p className="text-sm text-text-secondary">Vérifiez tous les détails avant publication</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Banner Image */}
        {campaign.bannerImage && (
          <div className="relative w-full h-64 rounded-lg overflow-hidden border border-border">
            <img
              src={campaign.bannerImage}
              alt={campaign.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/20">
                <p className="text-white text-sm font-body font-medium">Bannière de la campagne</p>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Header */}
        <div className="bg-gradient-to-r from-brand-accent/10 to-brand-primary/10 rounded-lg p-6 border border-brand-accent/20">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1">
              <h4 className="text-2xl font-headline font-bold text-text-primary mb-2">
                {campaign.name || 'Campagne sans titre'}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-2 text-text-secondary">
                  <Icon name="TagIcon" size={16} variant="outline" />
                  <span>{campaign.objective || 'Objectif non défini'}</span>
                </div>
                {campaign.templateName && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-brand-accent/10 text-brand-accent rounded-full text-xs font-medium">
                    <Icon name="TemplateIcon" size={14} variant="solid" />
                    <span>{campaign.templateName}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-body font-medium text-text-secondary mb-1">Budget Total</div>
              <div className="text-2xl font-headline font-bold text-brand-accent">
                {campaign.totalBudget.toLocaleString('fr-FR')} XOF
              </div>
            </div>
          </div>
        </div>

        {/* Key Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-background rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-brand-primary/10 rounded-lg flex items-center justify-center">
                <Icon name="UserGroupIcon" size={16} variant="outline" className="text-brand-primary" />
              </div>
              <span className="text-sm font-body font-bold text-text-primary">Public Cible</span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              {campaign.targetAudience || 'Non spécifié'}
            </p>
          </div>

          <div className="bg-background rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-brand-accent/10 rounded-lg flex items-center justify-center">
                <Icon name="CurrencyDollarIcon" size={16} variant="outline" className="text-brand-accent" />
              </div>
              <span className="text-sm font-body font-bold text-text-primary">Budget Influenceurs</span>
            </div>
            <p className="text-lg font-headline font-bold text-brand-accent">
              {campaign.totalBudget.toLocaleString('fr-FR')} XOF
            </p>
            <p className="text-xs text-text-tertiary mt-1">Réservé pour les honoraires des influenceurs</p>
            {campaign.influencerCount && (
              <p className="text-xs text-text-secondary mt-2">
                Cible: {campaign.influencerCount} influenceur{campaign.influencerCount > 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Template-specific fields */}
          {campaign.location && (
            <div className="bg-background rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-info/10 rounded-lg flex items-center justify-center">
                  <Icon name="MapPinIcon" size={16} variant="solid" className="text-info" />
                </div>
                <span className="text-sm font-body font-bold text-text-primary">Lieu de l'Événement</span>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed">
                {campaign.location}
              </p>
            </div>
          )}

          {campaign.eventDate && (
            <div className="bg-background rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-warning/10 rounded-lg flex items-center justify-center">
                  <Icon name="CalendarIcon" size={16} variant="outline" className="text-warning" />
                </div>
                <span className="text-sm font-body font-bold text-text-primary">Date de l'Événement</span>
              </div>
              <p className="text-sm text-text-secondary">
                {formatDate(campaign.eventDate)}
              </p>
            </div>
          )}

          {campaign.productName && (
            <div className="bg-background rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
                  <Icon name="SparklesIcon" size={16} variant="solid" className="text-success" />
                </div>
                <span className="text-sm font-body font-bold text-text-primary">Produit à Lancer</span>
              </div>
              <p className="text-sm text-text-secondary">
                {campaign.productName}
              </p>
            </div>
          )}

          {campaign.launchDate && (
            <div className="bg-background rounded-lg p-4 border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-error/10 rounded-lg flex items-center justify-center">
                  <Icon name="RocketLaunchIcon" size={16} variant="solid" className="text-error" />
                </div>
                <span className="text-sm font-body font-bold text-text-primary">Date de Lancement</span>
              </div>
              <p className="text-sm text-text-secondary">
                {formatDate(campaign.launchDate)}
              </p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="bg-background rounded-lg p-4 border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Icon name="DocumentTextIcon" size={18} variant="outline" className="text-brand-secondary" />
            <h5 className="text-sm font-body font-bold text-text-primary">Description de la Campagne</h5>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            {campaign.description || 'Aucune description fournie'}
          </p>
        </div>

        {/* Deliverables */}
        <div className="bg-background rounded-lg p-4 border border-border">
          <div className="flex items-center gap-2 mb-3">
            <Icon name="CheckCircleIcon" size={18} variant="solid" className="text-success" />
            <h5 className="text-sm font-body font-bold text-text-primary">Livrables Attendus</h5>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
            {campaign.deliverables || 'Aucun livrable spécifié'}
          </p>
        </div>

        {/* Requirements */}
        {campaign.requirements && (
          <div className="bg-background rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <Icon name="ExclamationCircleIcon" size={18} variant="solid" className="text-warning" />
              <h5 className="text-sm font-body font-bold text-text-primary">Exigences Particulières</h5>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              {campaign.requirements}
            </p>
          </div>
        )}

        {/* Timeline */}
        <div className="bg-background rounded-lg p-4 border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Icon name="CalendarDaysIcon" size={18} variant="outline" className="text-brand-accent" />
            <h5 className="text-sm font-body font-bold text-text-primary">Chronologie de la Campagne</h5>
          </div>
          
          {/* Campaign Period */}
          {(campaign.startDate || campaign.endDate) && (
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {campaign.startDate && (
                <div className="p-3 bg-brand-primary/5 border border-brand-primary/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon name="PlayIcon" size={14} variant="solid" className="text-brand-primary" />
                    <span className="text-xs font-body font-bold text-brand-primary uppercase tracking-wide">Début</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary">
                    {formatDate(campaign.startDate)}
                  </p>
                </div>
              )}
              
              {campaign.endDate && (
                <div className="p-3 bg-error/5 border border-error/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon name="StopIcon" size={14} variant="solid" className="text-error" />
                    <span className="text-xs font-body font-bold text-error uppercase tracking-wide">Fin</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary">
                    {formatDate(campaign.endDate)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Duration */}
          {campaign.startDate && campaign.endDate && (
            <div className="mb-4 p-3 bg-info/5 border border-info/20 rounded-lg flex items-center gap-2">
              <Icon name="ClockIcon" size={16} variant="outline" className="text-info" />
              <p className="text-sm text-text-primary">
                <span className="font-bold">Durée:</span>{' '}
                {Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - new Date(campaign.startDate).getTime()) / (1000 * 60 * 60 * 24)))} jours
              </p>
            </div>
          )}

          <div className="space-y-2">
            {campaign.milestones.length > 0 ? (
              <>
                <div className="text-xs font-body font-medium text-text-secondary mb-2">
                  Dates de Publication de Contenu ({campaign.milestones.length})
                </div>
                {campaign.milestones.map((milestone, index) => (
                  <div key={milestone.id} className="flex items-start gap-3 p-2 hover:bg-muted/50 rounded-lg transition-colors">
                    <div className="w-6 h-6 rounded-full bg-brand-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-brand-accent">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-text-primary">
                        {formatDate(milestone.date)}
                      </div>
                      {milestone.description && (
                        <p className="text-xs text-text-secondary mt-1">
                          {milestone.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <p className="text-sm text-text-secondary italic">Aucune date de publication ajoutée</p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-6 border-t border-border">
          <div className="bg-info/5 border border-info/20 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <Icon name="InformationCircleIcon" size={20} variant="solid" className="text-info flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary mb-1">
                  Prêt à publier votre campagne ?
                </p>
                <p className="text-xs text-text-secondary">
                  Une fois publiée, votre campagne sera visible par tous les influenceurs de la plateforme. Assurez-vous que toutes les informations sont correctes.
                </p>
              </div>
            </div>
          </div>
          
          <button
            onClick={onPublish}
            className="w-full px-6 py-4 bg-brand-accent text-brand-accent-foreground rounded-lg text-base font-cta font-bold hover:shadow-brand-lg hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-3"
          >
            <Icon name="RocketLaunchIcon" size={20} variant="solid" />
            <span>Publier la Campagne</span>
          </button>
        </div>
      </div>
    </div>
  );
}