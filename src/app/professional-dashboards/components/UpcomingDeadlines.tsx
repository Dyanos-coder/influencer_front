import Icon from '@/components/ui/AppIcon';

interface Deadline {
  id: number;
  title: string;
  date: string;
  time: string;
  priority: string;
  category: string;
}

interface UpcomingDeadlinesProps {
  deadlines: Deadline[];
}

export default function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'border-error bg-error/5';
      case 'medium':
        return 'border-warning bg-warning/5';
      case 'low':
        return 'border-success bg-success/5';
      default:
        return 'border-border bg-muted';
    }
  };

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <h3 className="text-lg font-headline font-bold text-text-primary mb-4">
        Upcoming Deadlines
      </h3>
      <div className="space-y-3">
        {deadlines.map((deadline) => (
          <div
            key={deadline.id}
            className={`p-4 rounded-lg border-l-4 ${getPriorityColor(
              deadline.priority
            )} hover:shadow-warm-sm transition-shadow duration-200`}
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="text-sm font-body font-bold text-text-primary flex-1">
                {deadline.title}
              </h4>
              <span className="px-2 py-1 rounded text-xs font-body font-medium bg-muted text-text-secondary ml-2">
                {deadline.category}
              </span>
            </div>
            <div className="flex items-center space-x-4 text-xs font-body text-text-secondary">
              <div className="flex items-center space-x-1">
                <Icon name="CalendarIcon" size={14} variant="outline" />
                <span>{deadline.date}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="ClockIcon" size={14} variant="outline" />
                <span>{deadline.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}