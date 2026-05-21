'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardStats from './DashboardStats';
import QuickActions from './QuickActions';
import PerformanceChart from './PerformanceChart';
import CampaignDistributionChart from './CampaignDistributionChart';
import RecentActivity from './RecentActivity';
import ActiveCampaigns from './ActiveCampaigns';
import UpcomingDeadlines from './UpcomingDeadlines';
import NotificationsPanel from './NotificationsPanel';
import EarningsTracker from './EarningsTracker';
import Icon from '@/components/ui/AppIcon';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { campaignService } from '@/services/campaignService';
import { dashboardService } from '@/services/dashboardService';

interface DashboardInteractiveProps {
  userRole: 'influencer' | 'business';
}

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: string;
}

export default function DashboardInteractive({ userRole }: DashboardInteractiveProps) {
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'campaigns' | 'notifications' | 'earnings'>('overview');
  const [activeCampaigns, setActiveCampaigns] = useState<any[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [campaignsError, setCampaignsError] = useState<string | null>(null);
  const [stats, setStats] = useState<StatCardProps[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [distribution, setDistribution] = useState({ totalCampaigns: 0, totalApplications: 0, acceptedApplications: 0 });
  const [loadingDistribution, setLoadingDistribution] = useState(true);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<any[]>([]);
  const [loadingDeadlines, setLoadingDeadlines] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState<any | null>(null);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoadingStats(true);
      try {
        const data = await dashboardService.getDashboardStats();
        
        console.log('📊 Stats dashboard:', data);

        if (userRole === 'business') {
          // Format stats for company
          const formattedStats: StatCardProps[] = [
            {
              title: 'Campagnes Actives',
              value: data.activeCampaigns?.toString() || '0',
              change: `+${data.activeCampaigns || 0}`,
              isPositive: true,
              icon: '🎯'
            },
            {
              title: 'Total Influenceurs',
              value: data.totalInfluencers?.toString() || '0',
              change: data.influencerChange >= 0 ? `+${data.influencerChange}%` : `${data.influencerChange}%`,
              isPositive: data.influencerChange >= 0,
              icon: '👥'
            },
            {
              title: 'Budget Campagnes',
              value: formatBudget(data.totalBudget || 0),
              change: data.budgetChange >= 0 ? `+${data.budgetChange}%` : `${data.budgetChange}%`,
              isPositive: data.budgetChange >= 0,
              icon: '💵'
            }
          ];
          setStats(formattedStats);
        } else {
          // Format stats for influencer
          const formattedStats: StatCardProps[] = [
            {
              title: 'Total Candidatures',
              value: data.totalApplications?.toString() || '0',
              change: data.applicationsChange >= 0 ? `+${data.applicationsChange}%` : `${data.applicationsChange}%`,
              isPositive: data.applicationsChange >= 0,
              icon: '📊'
            },
            {
              title: 'Collaborations Actives',
              value: data.activeCollaborations?.toString() || '0',
              change: data.collaborationsChange >= 0 ? `+${data.collaborationsChange}` : `${data.collaborationsChange}`,
              isPositive: data.collaborationsChange >= 0,
              icon: '🎯'
            },
            {
              title: 'Conversations',
              value: data.activeConversations?.toString() || '0',
              change: '+0',
              isPositive: true,
              icon: '💬'
            }
          ];
          setStats(formattedStats);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des stats:', error);
        // Garder des stats par défaut en cas d'erreur
        setStats(userRole === 'business' ? defaultBusinessStats : defaultInfluencerStats);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchDashboardStats();
  }, [userRole]);

  // Fonction pour formater le budget de manière intelligente
  const formatBudget = (amount: number): string => {
    if (amount === 0) return '0 XOF';
    if (amount < 1000) return `${Math.round(amount)} XOF`;
    if (amount < 1000000) return `${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}K XOF`;
    return `${(amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1)}M XOF`;
  };

  // Fetch campaign distribution
  useEffect(() => {
    const fetchDistribution = async () => {
      setLoadingDistribution(true);
      try {
        const data = await dashboardService.getCampaignDistribution();
        setDistribution(data);
      } catch (error) {
        console.error('Erreur lors du chargement de la distribution:', error);
      } finally {
        setLoadingDistribution(false);
      }
    };

    // Charger pour les entreprises ET les influenceurs
    fetchDistribution();
  }, [userRole]);

  // Fetch upcoming milestones
  useEffect(() => {
    const fetchMilestones = async () => {
      setLoadingDeadlines(true);
      try {
        const milestones = await dashboardService.getUpcomingMilestones();
        
        // Transformer les milestones en format attendu par UpcomingDeadlines
        const transformedDeadlines = milestones.map((milestone: any) => {
          const milestoneDate = new Date(milestone.date);
          const priority = milestone.status === 'in-progress' ? 'High' : 'Medium';
          
          return {
            id: milestone.id,
            title: `${milestone.title} - ${milestone.campaign_title}`,
            date: milestoneDate.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }),
            time: milestoneDate.toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit'
            }),
            priority: priority,
            category: milestone.description || 'Milestone'
          };
        });
        
        setUpcomingDeadlines(transformedDeadlines);
      } catch (error) {
        console.error('Erreur lors du chargement des milestones:', error);
      } finally {
        setLoadingDeadlines(false);
      }
    };

    fetchMilestones();
  }, []);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      setLoadingNotifications(true);
      try {
        const notifs = await dashboardService.getRecentActivities();
        
        // Transformer en format attendu par NotificationsPanel
        const formattedNotifications = notifs.map((notif: any) => ({
          id: notif.id,
          title: notif.title,
          message: notif.message,
          time: formatActivityTime(notif.created_at),
          type: notif.type || 'system',
          isRead: notif.is_read || false,
          relatedId: notif.related_id || null
        }));
        
        setNotifications(formattedNotifications);
      } catch (error) {
        console.error('Erreur lors du chargement des notifications:', error);
        setNotifications([]);
      } finally {
        setLoadingNotifications(false);
      }
    };

    fetchNotifications();
  }, []);

  // Fetch recent activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const activities = await dashboardService.getRecentActivities();
        
        // Transformer les notifications en format d'activités
        const formattedActivities = activities.map((notif: any) => ({
          id: notif.id,
          type: notif.type || 'system',
          title: notif.title,
          description: notif.message,
          time: formatActivityTime(notif.created_at),
          icon: getIconForType(notif.type),
          iconColor: getColorForType(notif.type)
        }));

        setRecentActivities(formattedActivities);
      } catch (error) {
        console.error('Erreur lors du chargement des activités:', error);
        // Garder les activités par défaut
        setRecentActivities(defaultActivities);
      }
    };

    fetchActivities();
  }, []);

  const formatActivityTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return 'À l\'instant';
    if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
    if (diffDays === 1) return 'Il y a 1 jour';
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    return date.toLocaleDateString('fr-FR');
  };

  const getIconForType = (type: string) => {
    const iconMap: Record<string, string> = {
      'campaign': 'MegaphoneIcon',
      'message': 'ChatBubbleLeftRightIcon',
      'payment': 'CurrencyDollarIcon',
      'system': 'BellIcon'
    };
    return iconMap[type] || 'BellIcon';
  };

  const getColorForType = (type: string) => {
    const colorMap: Record<string, string> = {
      'campaign': 'bg-brand-accent',
      'message': 'bg-brand-primary',
      'payment': 'bg-success',
      'system': 'bg-gray-500'
    };
    return colorMap[type] || 'bg-gray-500';
  };

  // Default stats en cas d'erreur
  const defaultInfluencerStats: StatCardProps[] = [
    { title: 'Total Candidatures', value: '0', change: '+0%', isPositive: true, icon: '📊' },
    { title: 'Collaborations Actives', value: '0', change: '+0', isPositive: true, icon: '🎯' },
    { title: 'Conversations', value: '0', change: '+0', isPositive: true, icon: '💬' },
  ];

  const defaultBusinessStats: StatCardProps[] = [
    { title: 'Campagnes Actives', value: '0', change: '+0', isPositive: true, icon: '🎯' },
    { title: 'Total Influenceurs', value: '0', change: '+0', isPositive: true, icon: '👥' },
    { title: 'Budget Campagnes', value: '0 XOF', change: '+0%', isPositive: true, icon: '💵' }
  ];

  // Fetch user's campaigns
  useEffect(() => {
    const fetchUserCampaigns = async () => {
      setLoadingCampaigns(true);
      setCampaignsError(null);
      try {
        // Fetch user's campaigns from database
        const userCampaigns = await campaignService.getMyCampaigns();
        
        console.log('📥 Campagnes dashboard:', userCampaigns);

        // Transform database campaigns to match the component's expected format
        const transformedCampaigns = userCampaigns.map((campaign: any) => {
          // Parse campaign_data to get bannerImage
          let bannerImage = "https://img.rocket.new/generatedImages/rocket_gen_img_1e118cd76-1764655048794.png";
          
          if (campaign.campaign_data) {
            try {
              const campaignData = typeof campaign.campaign_data === 'string' 
                ? JSON.parse(campaign.campaign_data) 
                : campaign.campaign_data;
              
              if (campaignData.bannerImage) {
                bannerImage = campaignData.bannerImage;
              }
            } catch (e) {
              console.error('Erreur parsing campaign_data:', e);
            }
          }

          // Pour les influenceurs, adapter le statut et la progression
          let displayStatus = 'Active';
          let displayProgress = 50;

          if (userRole === 'influencer' && campaign.my_application) {
            // Pour les influenceurs, le statut reflète leur participation
            displayStatus = 'En cours';
            // Calculer la progression en fonction des milestones ou autre logique
            displayProgress = 30; // Placeholder - peut être amélioré avec la vraie progression
          } else if (userRole === 'business') {
            // Pour les entreprises, utiliser le statut de la campagne
            displayStatus = campaign.status === 'published' ? 'Active' : 
                    campaign.status === 'pending' ? 'Pending' : 'Review';
            displayProgress = campaign.status === 'published' ? 50 : 
                     campaign.status === 'pending' ? 20 : 75;
          }

          return {
            id: campaign.id,
            title: campaign.title,
            brand: campaign.company_name || 'Mon Entreprise',
            brandLogo: bannerImage,
            brandLogoAlt: `${campaign.title} image`,
            status: displayStatus,
            progress: displayProgress,
            deadline: campaign.end_date ? new Date(campaign.end_date).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }) : 'Non définie',
            budget: `${(campaign.budget / 1000).toFixed(0)}K XOF`
          };
        });

        setActiveCampaigns(transformedCampaigns);
      } catch (error) {
        console.error('Erreur lors du chargement des campagnes:', error);
        setCampaignsError('Impossible de charger les campagnes');
      } finally {
        setLoadingCampaigns(false);
      }
    };

    fetchUserCampaigns();
  }, []);

  const performanceData = [
    { month: 'Jan', engagement: 3200, revenue: 450000 },
    { month: 'Fév', engagement: 3800, revenue: 520000 },
    { month: 'Mar', engagement: 4200, revenue: 680000 },
    { month: 'Avr', engagement: 3900, revenue: 590000 },
    { month: 'Mai', engagement: 4800, revenue: 750000 },
    { month: 'Juin', engagement: 5200, revenue: 820000 }];

  // Activités par défaut si le chargement échoue
  const defaultActivities = [
    {
      id: 1,
      type: 'campaign',
      title: 'Bienvenue sur votre dashboard',
      description: 'Commencez par créer une campagne ou explorer les influenceurs',
      time: 'Maintenant',
      icon: 'MegaphoneIcon',
      iconColor: 'bg-brand-accent'
    }
  ];

  const earningsData = {
    totalEarnings: '2.4M XOF',
    pendingPayments: '680K XOF',
    monthlyData: [
      { month: 'Juin 2026', amount: '820K XOF', campaigns: 4, growth: '+12%' },
      { month: 'Mai 2026', amount: '750K XOF', campaigns: 3, growth: '+8%' },
      { month: 'Avr 2026', amount: '590K XOF', campaigns: 3, growth: '-5%' },
      { month: 'Mar 2026', amount: '680K XOF', campaigns: 4, growth: '+15%' }]

  };

  const businessActions = [
    {
      label: 'Trouver Influenceurs',
      icon: 'MagnifyingGlassIcon',
      color: 'border-brand-primary hover:bg-brand-primary/5',
      onClick: () => router.push('/influencer-discovery-engine')
    },
    {
      label: 'Mes Campagnes',
      icon: 'MegaphoneIcon',
      color: 'border-brand-accent hover:bg-brand-accent/5',
      onClick: () => router.push('/campaign-creation-studio')
    },
    {
      label: 'Messages',
      icon: 'ChatBubbleLeftRightIcon',
      color: 'border-success hover:bg-success/5',
      onClick: () => router.push('/messaging-hub')
    },
    {
      label: 'Profil',
      icon: 'UserCircleIcon',
      color: 'border-brand-secondary hover:bg-brand-secondary/5',
      onClick: () => router.push('/profile')
    }
  ];

  const influencerActions = [
    {
      label: 'Campagnes',
      icon: 'MegaphoneIcon',
      color: 'border-brand-accent hover:bg-brand-accent/5',
      onClick: () => router.push('/campaigns')
    },
    {
      label: 'Messages',
      icon: 'ChatBubbleLeftRightIcon',
      color: 'border-success hover:bg-success/5',
      onClick: () => router.push('/messaging-hub')
    },
    {
      label: 'Profil',
      icon: 'UserCircleIcon',
      color: 'border-brand-primary hover:bg-brand-primary/5',
      onClick: () => router.push('/profile')
    }
  ];

  // Différents onglets selon le rôle
  const influencerTabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: 'HomeIcon' },
    { id: 'campaigns', label: 'Campagnes', icon: 'MegaphoneIcon' },
    { id: 'notifications', label: 'Notifications', icon: 'BellIcon' },
    { id: 'earnings', label: 'Revenus', icon: 'CurrencyDollarIcon' }
  ];

  const businessTabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: 'HomeIcon' },
    { id: 'campaigns', label: 'Campagnes', icon: 'MegaphoneIcon' },
    { id: 'notifications', label: 'Notifications', icon: 'BellIcon' }
  ];

  const tabs = userRole === 'influencer' ? influencerTabs : businessTabs;

  if (!isHydrated) {
    // ...
  }

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <QuickActions actions={userRole === 'influencer' ? influencerActions : businessActions} />

      {/* Tab navigation */}
      <Card>
        <CardContent className="p-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-body font-medium whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-brand-accent text-white shadow-warm-md'
                    : 'text-text-secondary hover:bg-muted hover:text-text-primary'
                }`}
              >
                <Icon name={tab.icon as any} size={16} variant={activeTab === tab.id ? 'solid' : 'outline'} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {activeTab === 'overview' && (
        <>
          {loadingStats ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-muted rounded w-24"></div>
                      <div className="h-8 bg-muted rounded w-16"></div>
                      <div className="h-3 bg-muted rounded w-20"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <DashboardStats stats={stats} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {loadingDistribution ? (
              <Card>
                <CardContent className="p-6 flex items-center justify-center min-h-[380px]">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-accent mx-auto mb-3"></div>
                    <p className="text-text-secondary font-body text-sm">Chargement de la distribution...</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <CampaignDistributionChart
                totalCampaigns={distribution.totalCampaigns}
                totalApplications={distribution.totalApplications}
                acceptedApplications={distribution.acceptedApplications}
                userRole={userRole}
              />
            )}
            <RecentActivity activities={recentActivities.length > 0 ? recentActivities : defaultActivities} />
          </div>
        </>
      )}

      {activeTab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {loadingCampaigns ? (
              <Card>
                <CardContent className="p-6 flex items-center justify-center min-h-[300px]">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-accent mx-auto mb-3"></div>
                    <p className="text-text-secondary font-body text-sm">Chargement des campagnes...</p>
                  </div>
                </CardContent>
              </Card>
            ) : campaignsError ? (
              <Card>
                <CardContent className="p-6 flex items-center justify-center min-h-[300px]">
                  <div className="text-center">
                    <Icon name="ExclamationTriangleIcon" size={40} variant="outline" className="text-error mx-auto mb-3" />
                    <p className="text-text-primary font-body font-medium mb-1">Erreur de chargement</p>
                    <p className="text-text-secondary font-body text-sm">{campaignsError}</p>
                  </div>
                </CardContent>
              </Card>
            ) : activeCampaigns.length === 0 ? (
              <Card>
                <CardContent className="p-6 flex items-center justify-center min-h-[300px]">
                  <div className="text-center">
                    <Icon name="RocketLaunchIcon" size={40} variant="outline" className="text-text-secondary mx-auto mb-3" />
                    <p className="text-text-primary font-body font-medium mb-1">Aucune campagne active</p>
                    <p className="text-text-secondary font-body text-sm mb-4">Créez votre première campagne pour commencer</p>
                    <Button onClick={() => router.push('/campaign-creation-studio')} size="sm">
                      Créer une campagne
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <ActiveCampaigns campaigns={activeCampaigns} />
            )}
          </div>
          <div>
            <UpcomingDeadlines deadlines={upcomingDeadlines} />
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="grid grid-cols-1 gap-6">
          {selectedNotification ? (
            <Card>
              <CardContent className="p-6">
                <div className="mb-6">
                  <button
                    onClick={() => setSelectedNotification(null)}
                    className="flex items-center gap-2 text-brand-accent hover:text-brand-primary transition-colors"
                  >
                    <Icon name="ArrowLeftIcon" size={18} variant="outline" />
                    <span className="font-body font-medium text-sm">Retour aux notifications</span>
                  </button>
                </div>
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-headline font-bold text-text-primary mb-1">
                      {selectedNotification.title}
                    </h2>
                    <p className="text-sm font-body text-text-secondary">{selectedNotification.time}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted border border-border">
                    <p className="text-base font-body text-text-primary leading-relaxed">
                      {selectedNotification.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={
                      selectedNotification.type === 'campaign' ? 'default' :
                      selectedNotification.type === 'message' ? 'secondary' :
                      selectedNotification.type === 'payment' ? 'success' : 'warning'
                    }>
                      {selectedNotification.type === 'campaign' ? 'Campagne' :
                       selectedNotification.type === 'message' ? 'Message' :
                       selectedNotification.type === 'payment' ? 'Paiement' : 'Alerte'}
                    </Badge>
                    {!selectedNotification.isRead && (
                      <Badge variant="outline">Non lu</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {loadingDistribution ? (
                <Card>
                  <CardContent className="p-6 flex items-center justify-center min-h-[380px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-accent mx-auto mb-3"></div>
                      <p className="text-text-secondary font-body text-sm">Chargement de la distribution...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <CampaignDistributionChart
                  totalCampaigns={distribution.totalCampaigns}
                  totalApplications={distribution.totalApplications}
                  acceptedApplications={distribution.acceptedApplications}
                  userRole={userRole}
                />
              )}
              {loadingNotifications ? (
                <Card>
                  <CardContent className="p-6 flex items-center justify-center min-h-[380px]">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-accent mx-auto mb-3"></div>
                      <p className="text-text-secondary font-body text-sm">Chargement des notifications...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <NotificationsPanel
                  notifications={notifications}
                  onNotificationClick={(notif) => {
                    if (notif.type === 'campaign' && notif.relatedId) {
                      router.push(`/campaigns/${notif.relatedId}`);
                      return;
                    }

                    setSelectedNotification(notif);
                  }}
                />
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'earnings' &&
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <PerformanceChart data={performanceData} />
          </div>
          <div>
            <EarningsTracker
              totalEarnings={earningsData.totalEarnings}
              pendingPayments={earningsData.pendingPayments}
              monthlyData={earningsData.monthlyData} />

          </div>
        </div>
      }
    </div>);

}