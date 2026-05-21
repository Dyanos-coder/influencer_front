import { Card, CardContent } from '@/components/ui/Card';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: string;
}

export default function DashboardStats({ stats }: { stats: StatCardProps[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="hover:shadow-warm-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-body text-text-secondary mb-1 truncate">{stat.title}</p>
                <p className="text-2xl lg:text-3xl font-headline font-bold text-text-primary">
                  {stat.value}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center flex-shrink-0 ml-3">
                <span className="text-2xl">{stat.icon}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 text-sm font-body font-semibold px-2 py-0.5 rounded-full ${
                stat.isPositive
                  ? 'bg-success/10 text-success'
                  : 'bg-error/10 text-error'
              }`}>
                <span>{stat.isPositive ? '↑' : '↓'}</span>
                {stat.change}
              </span>
              <span className="text-xs font-body text-text-secondary">vs mois dernier</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}