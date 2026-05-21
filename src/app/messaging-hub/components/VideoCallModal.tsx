'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  participantName: string;
  participantAvatar: string;
  participantAvatarAlt: string;
}

export default function VideoCallModal({
  isOpen,
  onClose,
  participantName,
  participantAvatar,
  participantAvatarAlt
}: VideoCallModalProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isOpen || !isHydrated) return;

    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isHydrated]);

  if (!isOpen) return null;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex-1 relative">
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-primary/20 to-brand-secondary/20">
          <div className="text-center">
            <AppImage
              src={participantAvatar}
              alt={participantAvatarAlt}
              className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-white/20"
            />
            <h2 className="text-2xl font-headline font-bold text-white mb-2">
              {participantName}
            </h2>
            {isHydrated && (
              <p className="text-white/80 text-sm">{formatDuration(callDuration)}</p>
            )}
          </div>
        </div>

        <div className="absolute top-4 right-4">
          <button
            onClick={onClose}
            className="p-3 bg-error text-error-foreground rounded-full hover:bg-error/90 transition-colors"
            aria-label="Terminer l'appel"
          >
            <Icon name="PhoneXMarkIcon" size={24} variant="solid" />
          </button>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-full transition-colors ${
              isMuted
                ? 'bg-error text-error-foreground'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            aria-label={isMuted ? 'Activer le micro' : 'Couper le micro'}
          >
            <Icon
              name={isMuted ? 'MicrophoneIcon' : 'MicrophoneIcon'}
              size={24}
              variant={isMuted ? 'solid' : 'outline'}
            />
          </button>
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-4 rounded-full transition-colors ${
              isVideoOff
                ? 'bg-error text-error-foreground'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            aria-label={isVideoOff ? 'Activer la vidéo' : 'Désactiver la vidéo'}
          >
            <Icon
              name={isVideoOff ? 'VideoCameraSlashIcon' : 'VideoCameraIcon'}
              size={24}
              variant={isVideoOff ? 'solid' : 'outline'}
            />
          </button>
        </div>
      </div>
    </div>
  );
}