'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';
import ConversationList from './ConversationList';
import MessageThread from './MessageThread';
import ContractModal from './ContractModal';
import CallConfirmationModal from './CallConfirmationModal';
import * as messageService from '@/services/messageService';
import { authService } from '@/services/authService';
import { socketService } from '@/services/socketService';

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  avatarAlt: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  userType: 'influencer' | 'business';
  influencer_name?: string;
  company_name?: string;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderAvatarAlt: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
  attachments?: {
    id: string;
    name: string;
    type: string;
    size: string;
    url: string;
  }[];
}

interface ContractTemplate {
  id: string;
  name: string;
  description: string;
  fields: {
    label: string;
    type: 'text' | 'number' | 'date' | 'textarea';
    required: boolean;
  }[];
}

export default function MessagingHubInteractive() {
  const searchParams = useSearchParams();
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messagesData, setMessagesData] = useState<Record<string, Message[]>>({});
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isConfirmCallModalOpen, setIsConfirmCallModalOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [showConversationList, setShowConversationList] = useState(true);
  const [canSendMessage, setCanSendMessage] = useState(true);
  const [awaitingResponseReason, setAwaitingResponseReason] = useState<string | null>(null);

  useEffect(() => {
    setIsHydrated(true);
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Charger les conversations réelles
  useEffect(() => {
    loadConversations();
  }, []);

  // Initialiser la connexion WebSocket une seule fois
  useEffect(() => {
    if (!isHydrated) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    socketService.connect(token);

    return () => {
      socketService.disconnect();
    };
  }, [isHydrated]);

  // Écouter les événements temps réel
  useEffect(() => {
    const unsubscribeMessage = socketService.onMessageNew(async (payload) => {
      await loadConversations({ silent: true });

      if (activeConversationId && payload.conversationId === activeConversationId) {
        await loadMessages(activeConversationId);
        await checkCanSendMessage(activeConversationId);
      }
    });

    const unsubscribeConversation = socketService.onConversationUpdated(async (payload) => {
      await loadConversations({ silent: true });

      if (activeConversationId && payload.conversationId === activeConversationId) {
        await checkCanSendMessage(activeConversationId);
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeConversation();
    };
  }, [activeConversationId]);

  // Ouvrir automatiquement une conversation si l'ID est dans l'URL
  useEffect(() => {
    const conversationParam = searchParams.get('conversation');
    if (conversationParam && conversations.length > 0 && !activeConversationId) {
      // Vérifier si la conversation existe dans la liste
      const conversationExists = conversations.find(c => c.id === conversationParam);
      if (conversationExists) {
        setActiveConversationId(conversationParam);
        // Sur mobile, masquer la liste des conversations pour afficher le thread
        if (isMobileView) {
          setShowConversationList(false);
        }
      }
    }
  }, [searchParams, conversations, activeConversationId, isMobileView]);

  // Charger les messages quand une conversation est sélectionnée
  useEffect(() => {
    if (activeConversationId) {
      loadMessages(activeConversationId);
      checkCanSendMessage(activeConversationId);
    }
  }, [activeConversationId]);

  const loadConversations = async (options?: { silent?: boolean }) => {
    const isSilent = options?.silent === true;

    try {
      if (!isSilent) {
        setLoading(true);
      }
      const data = await messageService.getConversations();
      
      // Transformer les données pour le format attendu
      const formattedConversations: Conversation[] = data.map((conv: any) => ({
        id: conv.id,
        name: conv.influencer_name || conv.company_name || 'Utilisateur',
        avatar: conv.influencer_photo || conv.company_logo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
        avatarAlt: conv.influencer_name || conv.company_name || 'Avatar',
        lastMessage: conv.last_message || 'Aucun message',
        timestamp: formatTimestamp(conv.last_message_at),
        unreadCount: conv.unread_count || 0,
        isOnline: false,
        userType: conv.influencer_name ? 'influencer' : 'business',
        influencer_name: conv.influencer_name,
        company_name: conv.company_name
      }));
      
      setConversations(formattedConversations);
    } catch (error) {
      console.error('Erreur chargement conversations:', error);
      setConversations([]);
    } finally {
      if (!isSilent) {
        setLoading(false);
      }
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const data = await messageService.getMessages(conversationId);
      const currentUser = authService.getUser();
      
      // Transformer les messages pour le format attendu
      const formattedMessages: Message[] = data.messages.map((msg: any) => {
        const isOwn = currentUser && msg.sender_id === currentUser.userId;
        return {
          id: msg.id.toString(),
          senderId: msg.sender_id.toString(),
          senderName: msg.sender_name || 'Utilisateur',
          senderAvatar: getAvatarForMessage(msg, data.conversation),
          senderAvatarAlt: msg.sender_name || 'Avatar',
          content: msg.content,
          timestamp: formatMessageTime(msg.sent_at),
          isOwn,
          attachments: []
        };
      });
      
      setMessagesData(prev => ({
        ...prev,
        [conversationId]: formattedMessages
      }));
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    }
  };

  const getAvatarForMessage = (msg: any, conversation: any) => {
    const currentUser = authService.getUser();
    
    // Si c'est mon message, retourner un avatar par défaut
    if (currentUser && msg.sender_id === currentUser.userId) {
      return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400';
    }
    
    // Sinon, retourner l'avatar de l'autre personne
    // Trouver la conversation correspondante pour avoir l'avatar
    const conv = conversations.find(c => c.id === conversation.id);
    return conv?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400';
  };

  const checkCanSendMessage = async (conversationId: string) => {
    try {
      const data = await messageService.canSendMessage(conversationId);
      setCanSendMessage(data.canSend);
      setAwaitingResponseReason(data.reason || null);
    } catch (error) {
      console.error('Erreur vérification envoi:', error);
      setCanSendMessage(true);
    }
  };

  const formatTimestamp = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'À l\'instant';
    if (diffHours < 24) return `${diffHours}h`;
    if (diffHours < 48) return 'Hier';
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const formatMessageTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const mockConversations: Conversation[] = [
    {
      id: '1',
      name: 'Aminata Diallo',
      avatar: "https://images.unsplash.com/photo-1606416132922-22ab37c1231e",
      avatarAlt: 'Jeune femme africaine souriante avec des tresses longues portant un haut jaune vif',
      lastMessage: 'Merci pour votre proposition ! Je suis très intéressée par cette collaboration.',
      timestamp: '10:30',
      unreadCount: 2,
      isOnline: true,
      userType: 'influencer'
    },
    {
      id: '2',
      name: 'TechStart Bénin',
      avatar: "https://img.rocket.new/generatedImages/rocket_gen_img_10d17e2d1-1763293910418.png",
      avatarAlt: 'Homme d\'affaires africain avec barbe soignée en costume bleu marine dans un bureau moderne',
      lastMessage: 'Pouvons-nous discuter des détails du contrat demain ?',
      timestamp: '09:15',
      unreadCount: 0,
      isOnline: false,
      userType: 'business'
    },
    {
      id: '3',
      name: 'Koffi Mensah',
      avatar: "https://img.rocket.new/generatedImages/rocket_gen_img_1f44f4439-1763293731587.png",
      avatarAlt: 'Jeune homme africain souriant avec chemise blanche dans un environnement professionnel',
      lastMessage: 'Les visuels sont prêts pour la campagne !',
      timestamp: 'Hier',
      unreadCount: 1,
      isOnline: true,
      userType: 'influencer'
    },
    {
      id: '4',
      name: 'Mode & Style SA',
      avatar: "https://img.rocket.new/generatedImages/rocket_gen_img_1336c6e7c-1763299688066.png",
      avatarAlt: 'Femme d\'affaires africaine élégante avec lunettes et blazer gris dans un bureau lumineux',
      lastMessage: 'Excellent travail sur la dernière publication !',
      timestamp: 'Hier',
      unreadCount: 0,
      isOnline: false,
      userType: 'business'
    },
    {
      id: '5',
      name: 'Fatoumata Koné',
      avatar: "https://images.unsplash.com/photo-1689338687556-06272721951c",
      avatarAlt: 'Jeune femme africaine avec foulard coloré et sourire radieux sur fond naturel',
      lastMessage: 'Je peux commencer la campagne la semaine prochaine.',
      timestamp: '15 Jan',
      unreadCount: 0,
      isOnline: true,
      userType: 'influencer'
    }];


  const mockMessages: Record<string, Message[]> = {
    '1': [
      {
        id: 'm1',
        senderId: '1',
        senderName: 'Aminata Diallo',
        senderAvatar: "https://images.unsplash.com/photo-1606416132922-22ab37c1231e",
        senderAvatarAlt: 'Jeune femme africaine souriante avec des tresses longues portant un haut jaune vif',
        content: 'Bonjour ! J\'ai vu votre proposition de collaboration pour la campagne de mode durable.',
        timestamp: '10:15',
        isOwn: false
      },
      {
        id: 'm2',
        senderId: 'me',
        senderName: 'Moi',
        senderAvatar: '',
        senderAvatarAlt: '',
        content: 'Bonjour Aminata ! Oui, nous pensons que votre audience serait parfaite pour cette campagne. Votre engagement sur les sujets de mode éthique est impressionnant.',
        timestamp: '10:20',
        isOwn: true
      },
      {
        id: 'm3',
        senderId: '1',
        senderName: 'Aminata Diallo',
        senderAvatar: "https://images.unsplash.com/photo-1606416132922-22ab37c1231e",
        senderAvatarAlt: 'Jeune femme africaine souriante avec des tresses longues portant un haut jaune vif',
        content: 'Merci pour votre proposition ! Je suis très intéressée par cette collaboration. Pouvez-vous me donner plus de détails sur les livrables attendus ?',
        timestamp: '10:30',
        isOwn: false
      }],

    '2': [
      {
        id: 'm4',
        senderId: '2',
        senderName: 'TechStart Bénin',
        senderAvatar: "https://img.rocket.new/generatedImages/rocket_gen_img_10d17e2d1-1763293910418.png",
        senderAvatarAlt: 'Homme d\'affaires africain avec barbe soignée en costume bleu marine dans un bureau moderne',
        content: 'Bonjour, nous avons examiné votre portfolio et nous aimerions discuter d\'une collaboration à long terme.',
        timestamp: '09:00',
        isOwn: false
      },
      {
        id: 'm5',
        senderId: 'me',
        senderName: 'Moi',
        senderAvatar: '',
        senderAvatarAlt: '',
        content: 'Bonjour ! Je suis ravi de cette opportunité. Quels sont vos objectifs pour cette collaboration ?',
        timestamp: '09:10',
        isOwn: true
      },
      {
        id: 'm6',
        senderId: '2',
        senderName: 'TechStart Bénin',
        senderAvatar: "https://img.rocket.new/generatedImages/rocket_gen_img_10d17e2d1-1763293910418.png",
        senderAvatarAlt: 'Homme d\'affaires africain avec barbe soignée en costume bleu marine dans un bureau moderne',
        content: 'Pouvons-nous discuter des détails du contrat demain ? Je vous enverrai un modèle de contrat.',
        timestamp: '09:15',
        isOwn: false,
        attachments: [
          {
            id: 'a1',
            name: 'Contrat_Collaboration_Draft.pdf',
            type: 'pdf',
            size: '245 KB',
            url: '#'
          }]

      }]

  };

  const mockContractTemplates: ContractTemplate[] = [
    {
      id: 'template1',
      name: 'Contrat de Collaboration Standard',
      description: 'Modèle de base pour une collaboration influenceur-marque',
      fields: [
        { label: 'Nom de la campagne', type: 'text', required: true },
        { label: 'Durée de la campagne', type: 'text', required: true },
        { label: 'Budget (XOF)', type: 'number', required: true },
        { label: 'Livrables', type: 'textarea', required: true },
        { label: 'Date de début', type: 'date', required: true },
        { label: 'Date de fin', type: 'date', required: true }]

    },
    {
      id: 'template2',
      name: 'Contrat de Partenariat à Long Terme',
      description: 'Pour des collaborations sur plusieurs mois',
      fields: [
        { label: 'Nom du partenariat', type: 'text', required: true },
        { label: 'Durée (mois)', type: 'number', required: true },
        { label: 'Budget mensuel (XOF)', type: 'number', required: true },
        { label: 'Objectifs du partenariat', type: 'textarea', required: true },
        { label: 'Fréquence des publications', type: 'text', required: true }]

    },
    {
      id: 'template3',
      name: 'Contrat de Campagne Événementielle',
      description: 'Pour la couverture d\'événements spécifiques',
      fields: [
        { label: 'Nom de l\'événement', type: 'text', required: true },
        { label: 'Date de l\'événement', type: 'date', required: true },
        { label: 'Lieu', type: 'text', required: true },
        { label: 'Type de couverture', type: 'textarea', required: true },
        { label: 'Rémunération (XOF)', type: 'number', required: true }]

    }];


  const handleSendMessage = async (content: string) => {
    if (!activeConversationId) return;

    try {
      // Trouver le destinataire depuis la conversation active
      const currentUser = authService.getUser();
      if (!currentUser) return;

      // Récupérer l'ID du destinataire depuis les données de conversation
      const conversationData = await messageService.getMessages(activeConversationId);
      const receiverId = conversationData.conversation.company_id === currentUser.userId
        ? conversationData.conversation.influencer_id
        : conversationData.conversation.company_id;

      await messageService.sendMessage({
        conversationId: activeConversationId,
        content,
        receiverId
      });

      // Recharger les messages après envoi
      await loadMessages(activeConversationId);
      
      // Vérifier si la conversation a été activée
      await checkCanSendMessage(activeConversationId);
    } catch (error: any) {
      console.error('Erreur envoi message:', error);
      alert(error.message || 'Erreur lors de l\'envoi du message');
    }
  };

  const handleStartVoiceCall = () => {
    if (!activeConversationId) return;
    setIsConfirmCallModalOpen(true);
  };

  const confirmVoiceCall = () => {
    if (!activeConversationId) return;

    // Récupérer la conversation active pour obtenir les noms
    const conversation = conversations.find(c => c.id === activeConversationId);
    
    if (!conversation) return;

    // Générer le nom de la salle Jitsi: nomInfluenceur_nomEntreprise_date_heure
    const influencerName = conversation.influencer_name || 'Influenceur';
    const companyName = conversation.company_name || 'Entreprise';
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const currentTime = `${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}`; // Format: HH-MM
    
    // Nettoyer les noms (enlever espaces et caractères spéciaux)
    const cleanInfluencerName = influencerName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Enlever les accents
      .replace(/[^a-zA-Z0-9]/g, '_')   // Remplacer caractères spéciaux par _
      .toLowerCase();
      
    const cleanCompanyName = companyName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase();

    const roomName = `${cleanInfluencerName}_${cleanCompanyName}_${currentDate}_${currentTime}`;
    const callLink = `https://meet.jit.si/${roomName}`;
    
    const callMessage = `📞 J'ai démarré un appel vocal. Rejoignez-moi ici : ${callLink}`;

    handleSendMessage(callMessage);
    setIsConfirmCallModalOpen(false);
  };

  const handleCreateContract = (templateId: string, data: Record<string, string>) => {
    console.log('Contrat créé:', templateId, data);
  };

  const activeConversation = conversations.find((c) => c.id === activeConversationId);
  const messages = activeConversationId ? messagesData[activeConversationId] || [] : [];

  if (!isHydrated || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Chargement...</p>
        </div>
      </div>);

  }

  return (
    <div className="flex h-screen bg-background">
      <div
        className={`${isMobileView ?
          showConversationList ?
            'w-full' : 'hidden' : 'w-80 lg:w-96'} border-r border-border flex flex-col`
        }>

        <div className="p-4 border-b border-border bg-card">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-headline font-bold text-text-primary">Messages</h1>
            <button
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Nouvelle conversation">

              <Icon name="PencilSquareIcon" size={20} variant="outline" />
            </button>
          </div>
          <div className="relative">
            <Icon
              name="MagnifyingGlassIcon"
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary" />

            <input
              type="text"
              placeholder="Rechercher une conversation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-sm font-body text-text-primary" />

          </div>
        </div>
        <ConversationList
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={(id) => {
            setActiveConversationId(id);
            if (isMobileView) {
              setShowConversationList(false);
            }
          }}
          searchQuery={searchQuery} />

      </div>

      <div
        className={`flex-1 ${isMobileView && showConversationList ? 'hidden' : 'flex'} flex-col`
        }>

        {activeConversationId && activeConversation ?
          <>
            {isMobileView &&
              <div className="p-4 border-b border-border bg-card">
                <button
                  onClick={() => setShowConversationList(true)}
                  className="flex items-center space-x-2 text-text-primary hover:text-brand-accent transition-colors">

                  <Icon name="ChevronLeftIcon" size={20} variant="outline" />
                  <span className="text-sm font-body font-medium">Retour</span>
                </button>
              </div>
            }
            <MessageThread
              messages={messages}
              conversationName={activeConversation.name}
              conversationAvatar={activeConversation.avatar}
              conversationAvatarAlt={activeConversation.avatarAlt}
              isOnline={activeConversation.isOnline}
              onSendMessage={handleSendMessage}
              onStartVoiceCall={handleStartVoiceCall}
              onViewContract={() => setIsContractModalOpen(true)}
              canSend={canSendMessage}
              awaitingResponseReason={awaitingResponseReason} />

          </> :

          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <Icon name="ChatBubbleLeftRightIcon" size={64} className="text-muted-foreground mb-4" />
            <h2 className="text-xl font-headline font-bold text-text-primary mb-2">
              Bienvenue sur Clap Influence Messaging
            </h2>
            <p className="text-text-secondary max-w-md">
              Sélectionnez une conversation pour commencer à échanger avec des influenceurs ou des entreprises.
            </p>
          </div>
        }
      </div>

      <ContractModal
        isOpen={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        templates={mockContractTemplates}
        onCreateContract={handleCreateContract} />

      {activeConversation && (
        <CallConfirmationModal
          isOpen={isConfirmCallModalOpen}
          onClose={() => setIsConfirmCallModalOpen(false)}
          onConfirm={confirmVoiceCall}
          participantName={activeConversation.name}
        />
      )}



    </div>);

}