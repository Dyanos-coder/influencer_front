import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface CampaignDistributionProps {
  totalCampaigns?: number;
  totalApplications: number;
  acceptedApplications?: number;
  userRole?: 'influencer' | 'business';
}

export default function CampaignDistributionChart({ 
  totalCampaigns = 0, 
  totalApplications, 
  acceptedApplications = 0,
  userRole = 'business'
}: CampaignDistributionProps) {
  
  const data = userRole === 'business' 
    ? [
        { name: 'Campagnes Créées', value: totalCampaigns },
        { name: 'Demandes d\'Intégration', value: totalApplications }
      ]
    : [
        { name: 'Candidatures Envoyées', value: totalApplications },
        { name: 'Candidatures Acceptées', value: acceptedApplications }
      ];

  const COLORS = userRole === 'business' 
    ? ['#2E8B57', '#E8744B'] 
    : ['#E8744B', '#2E8B57'];

  const totalValue = userRole === 'business' 
    ? totalCampaigns + totalApplications
    : totalApplications;

  const renderCustomLabel = (entry: any) => {
    const percent = ((entry.value / totalValue) * 100).toFixed(1);
    return `${entry.value} (${percent}%)`;
  };

  const isEmpty = userRole === 'business' 
    ? (totalCampaigns === 0 && totalApplications === 0)
    : (totalApplications === 0);

  const emptyMessage = userRole === 'business'
    ? {
        title: 'Aucune donnée disponible',
        subtitle: 'Créez votre première campagne pour voir les statistiques'
      }
    : {
        title: 'Aucune candidature',
        subtitle: 'Postulez à des campagnes pour voir vos statistiques'
      };

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-headline font-bold text-text-primary">
          {userRole === 'business' ? 'Distribution Campagnes' : 'Statistiques Candidatures'}
        </h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${userRole === 'business' ? 'bg-brand-accent' : 'bg-brand-primary'}`}></div>
            <span className="text-sm font-body text-text-secondary">
              {userRole === 'business' ? 'Campagnes' : 'Envoyées'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${userRole === 'business' ? 'bg-brand-primary' : 'bg-brand-accent'}`}></div>
            <span className="text-sm font-body text-text-secondary">
              {userRole === 'business' ? 'Demandes' : 'Acceptées'}
            </span>
          </div>
        </div>
      </div>
      
      {isEmpty ? (
        <div className="w-full h-80 flex items-center justify-center">
          <div className="text-center">
            <p className="text-text-secondary font-body">{emptyMessage.title}</p>
            <p className="text-text-tertiary font-body text-sm mt-2">
              {emptyMessage.subtitle}
            </p>
          </div>
        </div>
      ) : (
        <div className="w-full h-80" aria-label="Diagramme de distribution des campagnes">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 40, right: 20, bottom: 20, left: 20 }}>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={90}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '14px', fontFamily: 'Inter' }}
                verticalAlign="bottom"
                height={36}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}