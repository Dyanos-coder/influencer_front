'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/common/Header';
import DashboardInteractive from './components/DashboardInteractive';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import Icon from '@/components/ui/AppIcon';

export default function ProfessionalDashboardsPage() {
  const [userRole, setUserRole] = useState<'influencer' | 'business'>('influencer');
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date>(new Date());
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    const role = storedRole === 'company' ? 'business' : (storedRole as 'influencer' | 'business');
    if (role) setUserRole(role);
    const name = localStorage.getItem('userName') || localStorage.getItem('name') || '';
    setUserName(name);
    setIsLoading(false);
  }, []);

  const handleRefresh = useCallback(() => {
    setLastUpdatedAt(new Date());
    setRefreshKey(k => k + 1);
  }, []);

  const formatDateTime = (date: Date) =>
    date.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  const roleLabel = userRole === 'business' ? 'Entreprise' : 'Influenceur';
  const roleSubtitle = userRole === 'business'
    ? 'Gérez vos campagnes, suivez l\'engagement et pilotez votre stratégie'
    : 'Suivez vos collaborations, candidatures et revenus en temps réel';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary font-body">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20 pb-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Page header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl lg:text-4xl font-headline font-bold text-text-primary">
                  {userName ? `Bonjour, ${userName}` : 'Tableau de Bord'}
                </h1>
                <Badge variant={userRole === 'business' ? 'default' : 'secondary'}>
                  {roleLabel}
                </Badge>
              </div>
              <p className="text-base font-body text-text-secondary">{roleSubtitle}</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="text-xs font-body text-text-secondary hidden sm:block">
                Mis à jour : {formatDateTime(lastUpdatedAt)}
              </span>
              <Button variant="outline" size="sm" onClick={handleRefresh} className="flex items-center gap-2">
                <Icon name="ArrowPathIcon" size={16} variant="outline" />
                Actualiser
              </Button>
            </div>
          </div>

          <DashboardInteractive key={refreshKey} userRole={userRole} />
        </div>
      </main>
    </div>
  );
}