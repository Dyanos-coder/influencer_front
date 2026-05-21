import Icon from '@/components/ui/AppIcon';

interface Activity {
  id: number;
  type: string;
  title: string;
  description: string;
  time: string;
  icon: string;
  iconColor: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <h3 className="text-lg font-headline font-bold text-text-primary mb-4">
Récentes activités     </h3>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start space-x-4 p-4 rounded-lg hover:bg-muted transition-colors duration-200"
          >
            <div className={`w-10 h-10 rounded-full ${activity.iconColor} flex items-center justify-center flex-shrink-0`}>
              <Icon name={activity.icon as any} size={20} variant="solid" className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body font-medium text-text-primary mb-1">
                {activity.title}
              </p>
              <p className="text-sm font-body text-text-secondary mb-2">
                {activity.description}
              </p>
              <p className="text-xs font-body text-text-secondary">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}