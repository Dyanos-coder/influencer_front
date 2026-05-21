import Icon from '@/components/ui/AppIcon';

interface TimelineMilestone {
  id: string;
  title: string;
  date: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  description: string;
}

interface TimelineBuilderProps {
  milestones: TimelineMilestone[];
  onMilestoneUpdate: (milestoneId: string, field: string, value: string) => void;
  onAddMilestone: () => void;
  onRemoveMilestone: (milestoneId: string) => void;
  startDate: string;
  onStartDateChange: (date: string) => void;
  endDate: string;
  onEndDateChange: (date: string) => void;
}

export default function TimelineBuilder({ 
  milestones, 
  onMilestoneUpdate, 
  onAddMilestone, 
  onRemoveMilestone,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange
}: TimelineBuilderProps) {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-accent/10 rounded-lg flex items-center justify-center">
          <Icon name="CalendarDaysIcon" size={20} variant="outline" className="text-brand-accent" />
        </div>
        <div>
          <h3 className="text-lg font-headline font-bold text-text-primary">Chronologie de la Campagne</h3>
          <p className="text-sm text-text-secondary">Définissez la période et les dates de publication</p>
        </div>
      </div>

      {/* Campaign Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Start Date */}
        <div className="p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-lg">
          <label className="block text-sm font-body font-bold text-text-primary mb-2">
            Date de Début *
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <p className="text-xs text-text-tertiary mt-2">
            Début officiel de la campagne
          </p>
        </div>

        {/* End Date */}
        <div className="p-4 bg-error/5 border border-error/20 rounded-lg">
          <label className="block text-sm font-body font-bold text-text-primary mb-2">
            Date de Fin *
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            min={startDate}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
          />
          <p className="text-xs text-text-tertiary mt-2">
            Fin officielle de la campagne
          </p>
        </div>
      </div>

      {/* Duration Indicator */}
      {startDate && endDate && (
        <div className="mb-6 p-3 bg-info/5 border border-info/20 rounded-lg flex items-center gap-3">
          <Icon name="ClockIcon" size={18} variant="outline" className="text-info" />
          <div className="text-sm text-text-primary">
            <span className="font-bold">Durée de la campagne:</span>{' '}
            {Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)))} jours
          </div>
        </div>
      )}

      {/* Content Posting Dates */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-body font-bold text-text-primary">
            Dates de Publication de Contenu
          </h4>
          <button
            onClick={onAddMilestone}
            className="px-3 py-1.5 bg-brand-accent text-brand-accent-foreground rounded-lg text-xs font-cta font-bold hover:shadow-brand-lg transition-all duration-200 flex items-center gap-2"
          >
            <Icon name="PlusIcon" size={16} variant="solid" />
            <span>Ajouter une Date</span>
          </button>
        </div>
        <p className="text-xs text-text-secondary mb-4">
          Planifiez les jours où les influenceurs doivent publier du contenu pendant la campagne
        </p>
      </div>

      <div className="space-y-3">
        {milestones.map((milestone, index) => (
          <div key={milestone.id} className="relative">
            {index < milestones.length - 1 && (
              <div className="absolute left-5 top-12 bottom-0 w-0.5 bg-border" />
            )}
            
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-brand-accent/10 text-brand-accent font-bold text-sm">
                {index + 1}
              </div>
              
              <div className="flex-1 bg-background rounded-lg border border-border p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1">
                    <label className="block text-xs font-body font-medium text-text-secondary mb-1">
                      Date de Publication
                    </label>
                    <input
                      type="date"
                      value={milestone.date}
                      onChange={(e) => onMilestoneUpdate(milestone.id, 'date', e.target.value)}
                      className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    />
                  </div>
                  
                  <button
                    onClick={() => onRemoveMilestone(milestone.id)}
                    className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors mt-5"
                  >
                    <Icon name="TrashIcon" size={18} variant="outline" />
                  </button>
                </div>
                
                <div>
                  <label className="block text-xs font-body font-medium text-text-secondary mb-1">
                    Description (optionnelle)
                  </label>
                  <textarea
                    value={milestone.description}
                    onChange={(e) => onMilestoneUpdate(milestone.id, 'description', e.target.value)}
                    className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent resize-none"
                    placeholder="ex: Publication de stories Instagram"
                    rows={2}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {milestones.length === 0 && (
          <div className="text-center py-8 text-text-tertiary">
            <Icon name="CalendarIcon" size={48} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune date de publication ajoutée</p>
            <p className="text-xs mt-1">Cliquez sur "Ajouter une Date" pour planifier les publications</p>
          </div>
        )}
      </div>
    </div>
  );
}