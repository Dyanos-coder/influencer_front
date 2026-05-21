import Icon from '@/components/ui/AppIcon';

interface BudgetCalculatorProps {
  budget: {
    influencerFees: number;
    contentProduction: number;
    platformFees: number;
    contingency: number;
    influencerCount: number;
  };
  onBudgetChange: (category: string, value: number) => void;
}

export default function BudgetCalculator({ budget, onBudgetChange }: BudgetCalculatorProps) {
  const safeInfluencerCount = budget.influencerCount > 0 ? budget.influencerCount : 1;
  const estimatedPerInfluencer = Math.round(budget.influencerFees / safeInfluencerCount);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-primary/10 rounded-lg flex items-center justify-center">
          <Icon name="CurrencyDollarIcon" size={20} variant="outline" className="text-brand-primary" />
        </div>
        <div>
          <h3 className="text-lg font-headline font-bold text-text-primary">Budget de la Campagne</h3>
          <p className="text-sm text-text-secondary">Définissez le budget alloué aux influenceurs</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Nombre d'influenceurs a inclure *
          </label>
          <input
            type="number"
            value={budget.influencerCount}
            onChange={(e) => onBudgetChange('influencerCount', Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-lg font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent"
            placeholder="Ex: 8"
            min="1"
            step="1"
          />
          <p className="text-xs text-text-tertiary mt-2">
            Ce nombre vous aide a planifier un budget moyen par influenceur.
          </p>
        </div>

        <div>
          <label className="block text-sm font-body font-medium text-text-primary mb-2">
            Budget pour les Influenceurs *
          </label>
          <div className="relative">
            <input
              type="number"
              value={budget.influencerFees}
              onChange={(e) => onBudgetChange('influencerFees', parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-3 bg-background border border-border rounded-lg text-lg font-body text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent pr-16"
              placeholder="Ex: 500000"
              min="0"
              step="1000"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-text-secondary">
              XOF
            </span>
          </div>
          <p className="text-xs text-text-tertiary mt-2">
            Ce budget sera utilisé pour rémunérer les influenceurs sélectionnés pour votre campagne
          </p>
          <p className="text-xs text-brand-primary mt-1 font-medium">
            Estimation moyenne: {estimatedPerInfluencer.toLocaleString('fr-FR')} XOF par influenceur
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="flex items-start gap-3">
            <Icon name="InformationCircleIcon" size={20} className="text-brand-primary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-text-primary mb-1">Conseil de Budget</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                Le budget recommandé varie selon le type de campagne et le nombre d'influenceurs. 
                Prévoyez entre 50,000 et 500,000 XOF par influenceur selon leur audience.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-base font-headline font-bold text-text-primary">Budget Total</span>
            <span className="text-2xl font-headline font-bold text-brand-primary">
              {budget.influencerFees.toLocaleString('fr-FR')} XOF
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}