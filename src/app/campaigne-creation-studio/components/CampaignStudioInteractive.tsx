'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';
import CampaignTemplateCard from './CampaignTemplateCard';
import BudgetCalculator from './BudgetCalculator';
import TimelineBuilder from './TimelineBuilder';
import CampaignDetailsForm from './CampaignDetailsForm';
import CampaignPreview from './CampaignPreview';
import { useRouter } from 'next/navigation';
import { campaignService } from '@/services/campaignService';
import { paymentService } from '@/services/paymentService';
import SuccessPopup from '@/components/common/SuccessPopup';
import PaymentPhoneModal from '@/components/payments/PaymentPhoneModal';

interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  alt: string;
  estimatedBudget: string;
  duration: string;
  difficulty: string;
}

interface TimelineMilestone {
  id: string;
  title: string;
  date: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  description: string;
}

interface CampaignStudioInteractiveProps {
  editId?: string;
}

const TEMPLATE_OBJECTIVES: Record<string, string[]> = {
  'product-launch': [
    'Lancement de nouveau produit',
    'Génération de buzz',
    'Éducation du marché',
    'Précommandes et ventes initiales'
  ],
  'brand-awareness': [
    'Notoriété de marque',
    'Portée maximale',
    'Engagement communautaire',
    'Reconnaissance de marque'
  ],
  'event-promotion': [
    'Promotion d\'événement',
    'Vente de billets',
    'Participation maximale',
    'Couverture médiatique'
  ],
  'seasonal-campaign': [
    'Campagne saisonnière',
    'Ventes festives',
    'Promotion limitée',
    'Engagement saisonnier'
  ],
  'ugc-campaign': [
    'Contenu généré par utilisateurs',
    'Authenticité de marque',
    'Engagement communautaire',
    'Preuve sociale'
  ],
  'influencer-takeover': [
    'Prise de contrôle des réseaux sociaux',
    'Contenu authentique',
    'Engagement direct',
    'Croissance de followers'
  ]
};

export default function CampaignStudioInteractive({ editId }: CampaignStudioInteractiveProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState<{ title: string; message: string; isDraft?: boolean } | null>(null);
  const [isEditing, setIsEditing] = useState(!!editId);
  const [isLoadingCampaign, setIsLoadingCampaign] = useState(!!editId);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);

  const [campaignDetails, setCampaignDetails] = useState({
    name: '',
    category: '',
    objective: '',
    targetAudience: '',
    description: '',
    deliverables: '',
    requirements: '',
    bannerImage: '',
    // Template-specific fields
    location: '',
    locationCoordinates: undefined as { lat: number; lng: number } | undefined,
    eventDate: '',
    eventTime: '',
    productName: '',
    launchDate: ''
  });

  const [budget, setBudget] = useState({
    influencerFees: 0,
    contentProduction: 0,
    platformFees: 0,
    contingency: 0,
    influencerCount: 1
  });

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [milestones, setMilestones] = useState<TimelineMilestone[]>([]);

  const templates: CampaignTemplate[] = [
    {
      id: 'product-launch',
      name: 'Lancement de Produit',
      description: 'Parfait pour introduire de nouveaux produits sur le marché avec des partenariats d\'influenceurs et des avis authentiques',
      category: 'Lancement de Produit',
      image: "https://img.rocket.new/generatedImages/rocket_gen_img_1a8f26ebf-1767123516881.png",
      alt: 'Configuration professionnelle de photographie de produit avec smartphone sur fond blanc et éclairage de studio',
      estimatedBudget: '200,000 - 500,000 XOF',
      duration: '4-6 semaines',
      difficulty: 'Intermédiaire'
    },
    {
      id: 'brand-awareness',
      name: 'Notoriété de Marque',
      description: 'Construisez la reconnaissance et atteignez de nouveaux publics grâce à des collaborations stratégiques avec des influenceurs',
      category: 'Notoriété de Marque',
      image: "https://img.rocket.new/generatedImages/rocket_gen_img_1feda45ac-1767136399160.png",
      alt: 'Groupe diversifié de jeunes professionnels collaborant autour d\'un ordinateur portable dans un bureau moderne lumineux',
      estimatedBudget: '150,000 - 400,000 XOF',
      duration: '6-8 semaines',
      difficulty: 'Débutant'
    },
    {
      id: 'event-promotion',
      name: 'Promotion d\'Événement',
      description: 'Générez du buzz et stimulez la participation à vos événements avec des campagnes marketing d\'influenceurs ciblées',
      category: 'Marketing d\'Événement',
      image: "https://images.unsplash.com/photo-1603985863797-97ded9ac5eda",
      alt: 'Grande foule de personnes lors d\'un concert en plein air avec les mains levées et des lumières de scène colorées',
      estimatedBudget: '100,000 - 300,000 XOF',
      duration: '3-4 semaines',
      difficulty: 'Débutant'
    },
    {
      id: 'seasonal-campaign',
      name: 'Campagne Saisonnière',
      description: 'Profitez des vacances et des tendances saisonnières avec du contenu d\'influenceurs et des promotions opportunes',
      category: 'Saisonnier',
      image: "https://images.unsplash.com/photo-1703217160112-9405071ef4fe",
      alt: 'Scène de shopping de vacances festive avec des cadeaux emballés et des décorations saisonnières sur une table en bois',
      estimatedBudget: '180,000 - 450,000 XOF',
      duration: '4-5 semaines',
      difficulty: 'Intermédiaire'
    },
    {
      id: 'ugc-campaign',
      name: 'Contenu Généré par les Utilisateurs',
      description: 'Encouragez la création de contenu client authentique à travers des défis et campagnes menés par des influenceurs',
      category: 'CGU',
      image: "https://images.unsplash.com/photo-1665327469486-c1d47eed44ae",
      alt: 'Jeune femme enregistrant du contenu vidéo sur smartphone avec ring light dans un studio maison créatif',
      estimatedBudget: '120,000 - 350,000 XOF',
      duration: '5-7 semaines',
      difficulty: 'Avancé'
    },
    {
      id: 'influencer-takeover',
      name: 'Prise de Contrôle par Influenceur',
      description: 'Laissez les influenceurs prendre le contrôle de vos canaux sociaux pour des expériences de contenu authentiques et engageantes',
      category: 'Médias Sociaux',
      image: "https://images.unsplash.com/photo-1713865469475-938ff334f5af",
      alt: 'Jeune femme souriante aux longs cheveux bruns prenant un selfie avec un smartphone en extérieur à la lumière naturelle',
      estimatedBudget: '80,000 - 250,000 XOF',
      duration: '2-3 semaines',
      difficulty: 'Intermédiaire'
    }];


  const steps = [
    { number: 1, title: 'Choisir un Modèle', icon: 'RectangleStackIcon' },
    { number: 2, title: 'Détails de la Campagne', icon: 'DocumentTextIcon' },
    { number: 3, title: 'Planification du Budget', icon: 'CalculatorIcon' },
    { number: 4, title: 'Configuration Chronologique', icon: 'CalendarDaysIcon' },
    { number: 5, title: 'Révision & Publication', icon: 'EyeIcon' },
    { number: 6, title: 'Procéder au Paiement', icon: 'CreditCardIcon' }];

  const displaySteps = isEditing ? steps.filter(step => step.number !== 6) : steps;

  // Load campaign data if editing
  useEffect(() => {
    const loadCampaignData = async () => {
      if (!editId) return;
      
      try {
        setIsLoadingCampaign(true);
        const data = await campaignService.getCampaignDetails(editId);
        
        // Parse campaign_data
        let campaignData = null;
        try {
          campaignData = data.campaign_data ? JSON.parse(data.campaign_data) : null;
        } catch (e) {
          console.error('Error parsing campaign_data:', e);
        }

        // Parse budget_breakdown
        let budgetBreakdown = null;
        try {
          budgetBreakdown = data.budget_breakdown
            ? (typeof data.budget_breakdown === 'string'
              ? JSON.parse(data.budget_breakdown)
              : data.budget_breakdown)
            : null;
        } catch (e) {
          console.error('Error parsing budget_breakdown:', e);
        }

        // Set template
        setSelectedTemplate(data.template_id);
        
        // Set campaign details
        setCampaignDetails({
          name: data.title,
          category: data.category || '',
          objective: data.objective || '',
          targetAudience: data.target_audience || '',
          description: data.description || '',
          deliverables: campaignData?.deliverables || '',
          requirements: campaignData?.requirements || '',
          bannerImage: campaignData?.bannerImage || '',
          location: campaignData?.location || '',
          locationCoordinates: (campaignData?.latitude && campaignData?.longitude) 
            ? { lat: campaignData.latitude, lng: campaignData.longitude }
            : undefined,
          eventDate: campaignData?.event_date || '',
          eventTime: campaignData?.event_time || '',
          productName: campaignData?.product_name || '',
          launchDate: campaignData?.launch_date || ''
        });

        // Set dates
        setStartDate(data.start_date || '');
        setEndDate(data.end_date || '');

        // Set milestones if available
        if (campaignData?.milestones && Array.isArray(campaignData.milestones)) {
          setMilestones(campaignData.milestones);
        }

        // Set budget
        const totalBudget = data.budget || 0;
        const persistedInfluencerCount = Number(
          campaignData?.influencer_count ?? campaignData?.influencerCount ?? budgetBreakdown?.influencerCount ?? 1
        );
        setBudget({
          influencerFees: budgetBreakdown?.influencerFees || Math.round(totalBudget * 0.5),
          contentProduction: 0,
          platformFees: 0,
          contingency: 0,
          influencerCount: persistedInfluencerCount > 0 ? persistedInfluencerCount : 1
        });

        // Start at step 2 (skip template selection)
        setCurrentStep(2);
        
      } catch (error) {
        console.error('Error loading campaign:', error);
        alert('Erreur lors du chargement de la campagne');
      } finally {
        setIsLoadingCampaign(false);
      }
    };

    loadCampaignData();
  }, [editId]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find((t) => t.id === templateId);
    const defaultObjective = TEMPLATE_OBJECTIVES[templateId]?.[0] || '';
    if (template) {
      setCampaignDetails((prev) => ({
        ...prev,
        name: template.name,
        objective: defaultObjective || prev.objective
      }));
    }
    setCurrentStep(2);
  };

  const handleDetailsChange = (field: string, value: string) => {
    setCampaignDetails((prev) => ({ ...prev, [field]: value }));
  };

  const handleBudgetChange = (category: string, value: number) => {
    setBudget((prev) => ({ ...prev, [category]: value }));
  };

  const handleMilestoneUpdate = (milestoneId: string, field: string, value: string) => {
    setMilestones((prev) =>
      prev.map((m) => m.id === milestoneId ? { ...m, [field]: value } : m)
    );
  };

  const handleAddMilestone = () => {
    const newMilestone: TimelineMilestone = {
      id: Date.now().toString(),
      title: 'Nouvelle Étape',
      date: new Date().toISOString().split('T')[0],
      status: 'upcoming',
      description: ''
    };
    setMilestones((prev) => [...prev, newMilestone]);
  };

  const handleRemoveMilestone = (milestoneId: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== milestoneId));
  };

  const handlePublish = async () => {
    if (isEditing) {
      await handleCreateCampaignBeforePayment(false);
      return;
    }

    // Move to payment step for campaign creation
    setCurrentStep(6);
  };

  const handleProcessPayment = async (campaignIdOverride?: string, phoneNumber?: string) => {
    const targetCampaignId = campaignIdOverride || campaignId;

    if (!targetCampaignId) {
      alert('Erreur: Campagne non créée');
      return;
    }

    if (!phoneNumber) {
      setShowPaymentModal(true);
      return;
    }

    setIsProcessingPayment(true);

    try {
      // Initiate payment with return URL
      // MoneyFusion will redirect here after payment completion/cancellation
      const paymentResponse = await paymentService.initiateCampaignPayment(
        targetCampaignId,
        totalBudget,
        `${typeof window !== 'undefined' ? window.location.origin : ''}/campaign-creation-studio/${targetCampaignId}?payment_return=moneyfusion`,
        phoneNumber.trim()
      );
      setPaymentData(paymentResponse);
      
      // Redirect to MoneyFusion payment gateway
      const checkoutUrl = paymentResponse?.paymentUrl || paymentResponse?.url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        throw new Error('MoneyFusion n\'a pas renvoyé de lien de paiement.');
      }
    } catch (error: any) {
      console.error('❌ Erreur initiation paiement:', error);
      alert(error.message || 'Erreur lors de l\'initiation du paiement');
    } finally {
      setIsProcessingPayment(false);
      setShowPaymentModal(false);
    }
  };

  const handleCreateCampaignBeforePayment = async (shouldPay = true) => {
    setIsSubmitting(true);
    try {
      // Build campaign-specific data
      const campaignSpecificData: any = {
        deliverables:campaignDetails.deliverables,
        requirements: campaignDetails.requirements,
        bannerImage: campaignDetails.bannerImage,
        milestones: milestones,
        influencer_count: budget.influencerCount
      };

      // Add template-specific fields
      if (selectedTemplate === 'event-promotion' && campaignDetails.location && campaignDetails.eventDate) {
        campaignSpecificData.location = campaignDetails.location;
        campaignSpecificData.event_date = campaignDetails.eventDate;
        if (campaignDetails.eventTime) {
          campaignSpecificData.event_time = campaignDetails.eventTime;
        }
        
        if (campaignDetails.locationCoordinates) {
          campaignSpecificData.latitude = campaignDetails.locationCoordinates.lat;
          campaignSpecificData.longitude = campaignDetails.locationCoordinates.lng;
          console.log('📍 Coordonnées GPS sauvegardées:', {
            lat: campaignDetails.locationCoordinates.lat,
            lng: campaignDetails.locationCoordinates.lng,
            location: campaignDetails.location
          });
        }
      }

      if (selectedTemplate === 'product-launch' && campaignDetails.productName && campaignDetails.launchDate) {
        campaignSpecificData.product_name = campaignDetails.productName;
        campaignSpecificData.launch_date = campaignDetails.launchDate;
      }

      const payload = {
        title: campaignDetails.name,
        category: campaignDetails.category,
        description: campaignDetails.description,
        objective: campaignDetails.objective,
        target_audience: campaignDetails.targetAudience,
        budget: budget.influencerFees,
        budget_breakdown: { influencerFees: budget.influencerFees, influencerCount: budget.influencerCount },
        duration: templates.find(t => t.id === selectedTemplate)?.duration || 'Inconnue',
        template_id: selectedTemplate,
        campaign_data: campaignSpecificData,
        start_date: startDate,
        end_date: endDate,
        status: 'pending_payment'
      };

      console.log('📤 Envoi de la campagne:', payload);
      
      let result;
      if (isEditing && editId) {
        result = await campaignService.updateCampaign(editId, payload);
        console.log('✅ Campagne mise à jour:', result);
      } else {
        result = await campaignService.createCampaign(payload);
        console.log('✅ Campagne créée:', result);

        const createdCampaignId = result?.campaignId ?? result?.id ?? result?.campaign?.id;
        if (!createdCampaignId) {
          throw new Error('Campagne créée mais ID introuvable dans la réponse serveur.');
        }

        const createdCampaignIdStr = String(createdCampaignId);
        setCampaignId(createdCampaignIdStr);

        if (shouldPay) {
          // For new campaigns, trigger payment flow which will show modal if needed
          await handleProcessPayment(createdCampaignIdStr);
        } else {
          // Show success popup for campaign created without payment
          setSuccessMessage({
            title: "✅ Campagne Créée",
            message: "Votre campagne a été créée et est en attente de paiement. Complétez le paiement pour l'activer et la rendre visible aux influenceurs.",
            isDraft: true
          });
          setShowSuccessPopup(true);
          return; // Don't continue to editing success logic
        }
      }

      // Only redirect on success if we're not waiting for payment (which redirects externally)
      // or if we're editing (where payment is separate)
      if (isEditing) {
        // For editing, show success popup
        setSuccessMessage({
          title: "✅ Campagne Mise à Jour !",
          message: "Les modifications de votre campagne ont été enregistrées avec succès.",
          isDraft: false
        });
        setShowSuccessPopup(true);
      }
    } catch (error: any) {
      console.error('❌ Erreur:', error);
      alert(error.message || `Échec de ${isEditing ? 'la mise à jour' : 'la publication'} de la campagne`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBudget = budget.influencerFees;

  // Show loading state while loading campaign data
  if (isLoadingCampaign) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand-accent mx-auto mb-4"></div>
              <p className="text-text-secondary font-body">Chargement de la campagne...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
     

        <div className="mb-8 bg-card rounded-lg border border-border p-6">
          <div className="flex items-center justify-between overflow-x-auto">
            {displaySteps.map((step, index) =>
              <div key={step.number} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => setCurrentStep(step.number)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${currentStep === step.number ?
                      'bg-brand-accent text-brand-accent-foreground shadow-brand-lg scale-110' :
                      currentStep > step.number ?
                        'bg-success text-success-foreground' :
                        'bg-muted text-text-secondary'}`
                    }>

                    {currentStep > step.number ?
                      <Icon name="CheckIcon" size={24} variant="solid" /> :

                      <Icon name={step.icon as any} size={24} variant="outline" />
                    }
                  </button>
                  <span
                    className={`mt-2 text-xs font-body font-medium whitespace-nowrap ${currentStep === step.number ? 'text-brand-accent' : 'text-text-secondary'}`
                    }>

                    {step.title}
                  </span>
                </div>
                {index < displaySteps.length - 1 &&
                  <div
                    className={`w-16 h-0.5 mx-2 ${currentStep > step.number ? 'bg-success' : 'bg-border'}`
                    } />

                }
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {currentStep === 1 &&
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">
                  Choisissez un Modèle de Campagne
                </h2>
                <p className="text-text-secondary">
                  Commencez avec un modèle pré-construit ou créez à partir de zéro
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) =>
                  <CampaignTemplateCard
                    key={template.id}
                    template={template}
                    onSelect={handleTemplateSelect} />

                )}
              </div>
            </div>
          }

          {currentStep === 2 &&
            <div>
              <CampaignDetailsForm 
                details={campaignDetails} 
                onDetailsChange={handleDetailsChange}
                selectedTemplate={selectedTemplate || undefined}
              />
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-3 bg-background border border-border text-text-primary rounded-lg text-sm font-cta font-bold hover:bg-muted transition-colors flex items-center gap-2">

                  <Icon name="ArrowLeftIcon" size={18} variant="outline" />
                  <span>Retour</span>
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg transition-all flex items-center gap-2">

                  <span>Continuer</span>
                  <Icon name="ArrowRightIcon" size={18} variant="outline" />
                </button>
              </div>
            </div>
          }

          {currentStep === 3 &&
            <div>
              <BudgetCalculator
                budget={budget}
                onBudgetChange={handleBudgetChange}
              />
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-3 bg-background border border-border text-text-primary rounded-lg text-sm font-cta font-bold hover:bg-muted transition-colors flex items-center gap-2">

                  <Icon name="ArrowLeftIcon" size={18} variant="outline" />
                  <span>Retour</span>
                </button>
                <button
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg transition-all flex items-center gap-2">

                  <span>Continuer</span>
                  <Icon name="ArrowRightIcon" size={18} variant="outline" />
                </button>
              </div>
            </div>
          }

          {currentStep === 4 &&
            <div>
              <TimelineBuilder
                milestones={milestones}
                onMilestoneUpdate={handleMilestoneUpdate}
                onAddMilestone={handleAddMilestone}
                onRemoveMilestone={handleRemoveMilestone}
                startDate={startDate}
                onStartDateChange={setStartDate}
                endDate={endDate}
                onEndDateChange={setEndDate} />

              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-3 bg-background border border-border text-text-primary rounded-lg text-sm font-cta font-bold hover:bg-muted transition-colors flex items-center gap-2">

                  <Icon name="ArrowLeftIcon" size={18} variant="outline" />
                  <span>Retour</span>
                </button>
                <button
                  onClick={() => setCurrentStep(5)}
                  className="px-6 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg transition-all flex items-center gap-2">

                  <span>Examiner la Campagne</span>
                  <Icon name="ArrowRightIcon" size={18} variant="outline" />
                </button>
              </div>
            </div>
          }

          {currentStep === 5 &&
            <div>
              <CampaignPreview
                campaign={{
                  ...campaignDetails,
                  totalBudget,
                  influencerCount: budget.influencerCount,
                  milestones,
                  templateName: templates.find(t => t.id === selectedTemplate)?.name,
                  startDate,
                  endDate
                }}
                onPublish={handlePublish} />

              <div className="mt-6">
                <button
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-3 bg-background border border-border text-text-primary rounded-lg text-sm font-cta font-bold hover:bg-muted transition-colors flex items-center gap-2">

                  <Icon name="ArrowLeftIcon" size={18} variant="outline" />
                  <span>Retour à la Chronologie</span>
                </button>
              </div>
            </div>
          }

          {currentStep === 6 && !isEditing &&
            <div>
              <div className="max-w-2xl mx-auto">
                <div className="bg-card rounded-xl shadow-warm-lg p-8 border border-border">
                  <div className="text-center mb-8">
                    <Icon name="CreditCardIcon" size={48} className="mx-auto mb-4 text-brand-accent" />
                    <h2 className="text-2xl font-headline font-bold text-text-primary mb-2">
                      Procéder au Paiement
                    </h2>
                    <p className="text-text-secondary">
                      Finalisez la création de votre campagne en effectuant le paiement
                    </p>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-6 mb-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-text-secondary">Budget de la campagne:</span>
                        <span className="font-bold text-text-primary">{totalBudget.toLocaleString('fr-FR')} XOF</span>
                      </div>
                      <div className="border-t border-border pt-3"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-text-secondary">Frais de plateforme (5%):</span>
                        <span className="font-bold text-brand-accent">{(totalBudget * 0.05).toLocaleString('fr-FR')} XOF</span>
                      </div>
                      <div className="border-t border-border pt-3"></div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-text-primary">Montant total à payer:</span>
                        <span className="text-xl font-bold text-brand-accent">{(totalBudget * 1.05).toLocaleString('fr-FR')} XOF</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-brand-accent/10 border border-brand-accent/20 rounded-lg p-4 mb-6">
                    <p className="text-sm text-text-secondary flex items-start gap-2">
                      <Icon name="InformationCircleIcon" size={18} className="flex-shrink-0 mt-0.5 text-brand-accent" />
                      <span>
                        Vous serez redirigé vers MoneyFusion pour passer votre paiement de manière sécurisée. Votre campagne ne sera activée qu'après confirmation du paiement.
                      </span>
                    </p>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setCurrentStep(5)}
                      disabled={isSubmitting || isProcessingPayment}
                      className="flex-1 px-6 py-3 bg-background border border-border text-text-primary rounded-lg font-medium hover:bg-muted transition-colors disabled:opacity-50">

                      Retour
                    </button>
                    <button
                      onClick={() => handleCreateCampaignBeforePayment(true)}
                      disabled={isSubmitting || isProcessingPayment}
                      className="flex-1 px-6 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg font-bold hover:shadow-brand-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2">

                      {isSubmitting || isProcessingPayment ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Traitement en cours...</span>
                        </>
                      ) : (
                        <>
                          <Icon name="CreditCardIcon" size={20} variant="outline" />
                          <span>Procéder au Paiement</span>
                        </>
                      )}
                    </button>
                  </div>

                  {!isEditing && (
                    <div className="mt-3 text-center">
                      <button
                        onClick={() => handleCreateCampaignBeforePayment(false)}
                        disabled={isSubmitting || isProcessingPayment}
                        className="text-sm text-text-secondary hover:text-text-primary underline underline-offset-2 disabled:opacity-50">
                        Créer sans payer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      {/* Success Popup */}
      <SuccessPopup
        isOpen={showSuccessPopup}
        onClose={() => {
          setShowSuccessPopup(false);
          if (successMessage?.isDraft) {
            // Stay on current campaign page for draft
            if (campaignId) {
              router.push(`/campaign-creation-studio/${campaignId}`);
            }
          } else if (isEditing && editId) {
            router.push(`/campaign-creation-studio/${editId}`);
          } else {
            router.push('/campaigns');
          }
        }}
        title={successMessage?.title || "🎉 Campagne Publiée avec Succès !"}
        message={successMessage?.message || "Votre campagne a été créée et est maintenant visible par tous les influenceurs de la plateforme."}
        autoCloseDuration={successMessage?.isDraft ? 4000 : 3000}
      />

      <PaymentPhoneModal
        isOpen={showPaymentModal}
        baseAmount={totalBudget}
        totalAmount={totalBudget * 1.05}
        isProcessing={isProcessingPayment}
        onClose={() => setShowPaymentModal(false)}
        onConfirm={(phoneNumber) => handleProcessPayment(campaignId || undefined, phoneNumber)}
      />
    </div>);

}