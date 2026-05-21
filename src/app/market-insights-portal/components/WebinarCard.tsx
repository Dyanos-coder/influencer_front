import Icon from '@/components/ui/AppIcon';

interface WebinarCardProps {
  title: string;
  speaker: string;
  date: string;
  time: string;
  duration: string;
  attendees: number;
  isUpcoming: boolean;
  onRegister: () => void;
}

export default function WebinarCard({ 
  title, 
  speaker, 
  date, 
  time, 
  duration, 
  attendees, 
  isUpcoming,
  onRegister 
}: WebinarCardProps) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border hover:shadow-warm-lg transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-brand-accent/10 rounded-lg">
            <Icon name="VideoCameraIcon" size={20} variant="solid" className="text-brand-accent" />
          </div>
          <span className={`px-3 py-1 text-xs font-cta font-bold rounded-full ${
            isUpcoming 
              ? 'bg-success/10 text-success' :'bg-muted text-text-secondary'
          }`}>
            {isUpcoming ? 'À venir' : 'Enregistré'}
          </span>
        </div>
      </div>
      
      <h4 className="text-lg font-headline font-bold text-text-primary mb-3 line-clamp-2">
        {title}
      </h4>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Icon name="UserIcon" size={16} variant="outline" />
          <span>{speaker}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Icon name="CalendarIcon" size={16} variant="outline" />
          <span>{date} à {time}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Icon name="ClockIcon" size={16} variant="outline" />
          <span>{duration}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Icon name="UsersIcon" size={16} variant="outline" />
          <span>{attendees} participants</span>
        </div>
      </div>
      
      <button
        onClick={onRegister}
        className={`w-full py-3 rounded-lg text-sm font-cta font-bold transition-all ${
          isUpcoming
            ? 'bg-brand-accent text-brand-accent-foreground hover:shadow-brand-lg hover:scale-105'
            : 'bg-muted text-text-primary hover:bg-border'
        }`}
      >
        {isUpcoming ? "S'inscrire maintenant" : 'Voir l\'enregistrement'}
      </button>
    </div>
  );
}