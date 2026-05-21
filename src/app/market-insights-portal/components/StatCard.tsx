import Icon from '@/components/ui/AppIcon';

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
}

export default function StatCard({ icon, label, value, trend, trendUp }: StatCardProps) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border hover:shadow-warm-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-brand-accent/10 rounded-lg">
          <Icon name={icon as any} size={24} variant="solid" className="text-brand-accent" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-cta font-medium ${trendUp ? 'text-success' : 'text-error'}`}>
            <Icon name={trendUp ? 'ArrowTrendingUpIcon' : 'ArrowTrendingDownIcon'} size={16} variant="solid" />
            {trend}
          </div>
        )}
      </div>
      
      <div className="text-3xl font-headline font-bold text-text-primary mb-1">
        {value}
      </div>
      
      <div className="text-sm text-text-secondary">
        {label}
      </div>
    </div>
  );
}