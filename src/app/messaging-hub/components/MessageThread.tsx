'use client';

import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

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

interface MessageThreadProps {
  messages: Message[];
  conversationName: string;
  conversationAvatar: string;
  conversationAvatarAlt: string;
  isOnline: boolean;
  onSendMessage: (content: string) => void;
  onStartVoiceCall: () => void;
  onViewContract: () => void;
  canSend?: boolean;
  awaitingResponseReason?: string | null;
}

export default function MessageThread({
  messages,
  conversationName,
  conversationAvatar,
  conversationAvatarAlt,
  isOnline,
  onSendMessage,
  onStartVoiceCall,
  onViewContract,
  canSend = true,
  awaitingResponseReason = null
}: MessageThreadProps) {
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const previousScrollHeightRef = useRef(0);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
      shouldAutoScrollRef.current = distanceToBottom < 80;
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  useLayoutEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    if (shouldAutoScrollRef.current) {
      container.scrollTop = container.scrollHeight;
    } else {
      const delta = container.scrollHeight - previousScrollHeightRef.current;
      if (delta > 0) {
        container.scrollTop += delta;
      }
    }

    previousScrollHeightRef.current = container.scrollHeight;
  }, [messages]);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput);
      setMessageInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Fonction pour rendre les liens cliquables
  const renderMessageContent = (content: string) => {
    // Regex pour détecter les URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = content.split(urlRegex);

    return parts.map((part, index) => {
      // Si c'est une URL, créer un lien cliquable
      if (urlRegex.test(part)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-80 transition-opacity font-medium"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      // Sinon, retourner le texte normal
      return <span key={index}>{part}</span>;
    });
  };



  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <AppImage
              src={conversationAvatar}
              alt={conversationAvatarAlt}
              className="w-10 h-10 rounded-full object-cover"
            />
            {isOnline && (
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-card"></span>
            )}
          </div>
          <div>
            <h2 className="font-headline font-bold text-text-primary">{conversationName}</h2>
            <p className="text-xs text-text-secondary">
              {isOnline ? 'En ligne' : 'Hors ligne'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onStartVoiceCall}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Démarrer un appel vocal"
          >
            <Icon name="PhoneIcon" size={20} variant="outline" />
          </button>
          <button
            onClick={onViewContract}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Voir le contrat"
          >
            <Icon name="DocumentTextIcon" size={20} variant="outline" />
          </button>
        </div>
      </div>

      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex space-x-2 max-w-[70%] ${message.isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {!message.isOwn && (
                <AppImage
                  src={message.senderAvatar}
                  alt={message.senderAvatarAlt}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                />
              )}
              <div>
                <div
                  className={`rounded-lg p-3 ${message.isOwn
                    ? 'bg-brand-accent text-brand-accent-foreground'
                    : 'bg-card text-text-primary'
                    }`}
                >
                  <div className="text-sm font-body whitespace-pre-wrap break-words">
                    {renderMessageContent(message.content)}
                  </div>
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {message.attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex items-center space-x-2 p-2 bg-background/10 rounded"
                        >
                          <Icon name="PaperClipIcon" size={16} variant="outline" />
                          <span className="text-xs truncate flex-1">{attachment.name}</span>
                          <span className="text-xs opacity-70">{attachment.size}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className={`text-xs text-text-secondary mt-1 ${message.isOwn ? 'text-right' : 'text-left'}`}>
                  {message.timestamp}
                </p>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
              <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
            </div>
            <span className="text-xs text-text-secondary">En train d'écrire...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-border bg-card">
        {!canSend && awaitingResponseReason ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Icon name="ExclamationTriangleIcon" size={20} variant="solid" className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300 mb-1">
                  Message en attente de réponse
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-400">
                  {awaitingResponseReason}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-end space-x-2">
            <div className="flex-1 relative">
              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Écrivez votre message..."
                className="w-full px-4 py-3 pr-12 bg-background border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring text-sm font-body text-text-primary"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              className="p-3 bg-brand-accent text-brand-accent-foreground rounded-lg hover:shadow-brand-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0"
              aria-label="Envoyer le message"
            >
              <Icon name="PaperAirplaneIcon" size={20} variant="solid" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}