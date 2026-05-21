import Icon from '@/components/ui/AppIcon';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface QuickAction {
  label: string;
  icon: string;
  color: string;
  onClick: () => void;
}

interface QuickActionsProps {
  actions: QuickAction[];
}

export default function QuickActions({ actions }: QuickActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions Rapides</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed ${action.color} hover:scale-105 transition-all duration-200 min-w-[140px] flex-1 max-w-[200px]`}
            >
              <Icon name={action.icon as any} size={26} variant="outline" />
              <span className="text-sm font-body font-medium text-text-primary mt-2 text-center">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}