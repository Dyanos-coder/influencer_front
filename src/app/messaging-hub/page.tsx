import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import MessagingHubInteractive from './components/MessagingHubInteractive';

export const metadata: Metadata = {
  title: 'Centre de Messagerie - Clap Influence',
  description: 'Integrated communication suite with real-time messaging, video calls, file sharing, contract management, and negotiation tools for seamless influencer-business collaboration.',
};

export default function MessagingHubPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16 h-screen">
        <MessagingHubInteractive />
      </div>
    </div>
  );
}