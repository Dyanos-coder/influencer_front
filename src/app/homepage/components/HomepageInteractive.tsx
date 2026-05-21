'use client';

import { useState, useEffect } from 'react';
import HeroSection from './HeroSection';
import ValueProposition from './ValueProposition';
import FeaturedInfluencers from './FeaturedInfluencers';
import CampaignShowcase from './CampaignShowcase';
import EventsPreview from './EventsPreview';
import TrustBar from './TrustBar';
import Footer from '@/components/common/Footer';

interface HomepageInteractiveProps {
  className?: string;
}

const HomepageInteractive = ({ className = '' }: HomepageInteractiveProps) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('fr');

  useEffect(() => {
    setIsHydrated(true);

    // Check for saved language preference
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('preferredLanguage') || 'fr';
      setCurrentLanguage(savedLanguage);
    }
  }, []);

  if (!isHydrated) {
    return (
      <div className={`min-h-screen bg-background ${className}`}>
        <div className="animate-pulse">
          <div className="h-96 bg-muted"></div>
          <div className="h-64 bg-card mt-8"></div>
          <div className="h-64 bg-muted mt-8"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-background ${className}`}>
      <HeroSection />
      <TrustBar />
      <ValueProposition />
      <FeaturedInfluencers />
      <CampaignShowcase />
      <EventsPreview />
      <Footer />
    </div>
  );
};

export default HomepageInteractive;