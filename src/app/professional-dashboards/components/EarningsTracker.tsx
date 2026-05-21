import Icon from '@/components/ui/AppIcon';

interface EarningData {
  month: string;
  amount: string;
  campaigns: number;
  growth: string;
}

interface EarningsTrackerProps {
  totalEarnings: string;
  pendingPayments: string;
  monthlyData: EarningData[];
}

export default function EarningsTracker({ totalEarnings, pendingPayments, monthlyData }: EarningsTrackerProps) {
  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <h3 className="text-lg font-headline font-bold text-text-primary mb-6">
        Earnings Tracker
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-lg bg-success/10 border border-success/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-body text-text-secondary">Total Earnings</span>
            <Icon name="CurrencyDollarIcon" size={20} variant="solid" className="text-success" />
          </div>
          <p className="text-2xl font-headline font-bold text-success">{totalEarnings}</p>
        </div>
        <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-body text-text-secondary">Pending Payments</span>
            <Icon name="ClockIcon" size={20} variant="solid" className="text-warning" />
          </div>
          <p className="text-2xl font-headline font-bold text-warning">{pendingPayments}</p>
        </div>
      </div>
      <div className="space-y-3">
        <h4 className="text-sm font-body font-bold text-text-primary">Monthly Breakdown</h4>
        {monthlyData.map((data, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-brand-accent/5 transition-colors duration-200"
          >
            <div className="flex-1">
              <p className="text-sm font-body font-medium text-text-primary mb-1">{data.month}</p>
              <p className="text-xs font-body text-text-secondary">{data.campaigns} campaigns</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-body font-bold text-text-primary mb-1">{data.amount}</p>
              <p className="text-xs font-body text-success">{data.growth}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}