'use client';


import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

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
}

interface ConversationListProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  searchQuery: string;
}

export default function ConversationList({
  conversations,
  activeConversationId,
  onSelectConversation,
  searchQuery
}: ConversationListProps) {
  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <Icon name="ChatBubbleLeftRightIcon" size={48} className="text-muted-foreground mb-4" />
            <p className="text-text-secondary text-sm">
              {searchQuery ? 'Aucune conversation trouvée' : 'Aucune conversation'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                className={`w-full p-4 flex items-start space-x-3 hover:bg-muted transition-colors ${
                  activeConversationId === conversation.id ? 'bg-muted' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <AppImage
                    src={conversation.avatar}
                    alt={conversation.avatarAlt}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  {conversation.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-card"></span>
                  )}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-headline font-semibold text-sm text-text-primary truncate">
                      {conversation.name}
                    </h3>
                    <span className="text-xs text-text-secondary ml-2 flex-shrink-0">
                      {conversation.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-text-secondary truncate flex-1">
                      {conversation.lastMessage}
                    </p>
                    {conversation.unreadCount > 0 && (
                      <span className="ml-2 flex-shrink-0 bg-brand-accent text-brand-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}