import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

interface Campaign {
  id: number;
  title: string;
  brand: string;
  brandLogo: string;
  brandLogoAlt: string;
  status: string;
  progress: number;
  deadline: string;
  budget: string;
}

interface ActiveCampaignsProps {
  campaigns: Campaign[];
}

export default function ActiveCampaigns({ campaigns }: ActiveCampaignsProps) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-success/10 text-success';
      case 'pending':
        return 'bg-warning/10 text-warning';
      case 'review':
        return 'bg-brand-accent/10 text-brand-accent';
      default:
        return 'bg-muted text-text-secondary';
    }
  };

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-bold text-text-primary">
          Active Campaigns
        </h3>
        <button className="text-sm font-body font-medium text-brand-accent hover:text-brand-primary transition-colors">
          View All
        </button>
      </div>
      <div className="space-y-4">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="p-4 rounded-lg border border-border hover:shadow-warm-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  <AppImage
                    src={campaign.brandLogo}
                    alt={campaign.brandLogoAlt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-body font-bold text-text-primary mb-1">
                    {campaign.title}
                  </h4>
                  <p className="text-xs font-body text-text-secondary">{campaign.brand}</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-body font-medium ${getStatusColor(
                  campaign.status
                )}`}
              >
                {campaign.status}
              </span>
            </div>
            <div className="mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-body text-text-secondary">Progress</span>
                <span className="text-xs font-body font-medium text-text-primary">
                  {campaign.progress}%
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-accent rounded-full transition-all duration-300"
                  style={{ width: `${campaign.progress}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs font-body">
              <div className="flex items-center space-x-1 text-text-secondary">
                <Icon name="CalendarIcon" size={14} variant="outline" />
                <span>{campaign.deadline}</span>
              </div>
              <div className="flex items-center space-x-1 text-brand-primary font-medium">
                <Icon name="CurrencyDollarIcon" size={14} variant="solid" />
                <span>{campaign.budget}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}