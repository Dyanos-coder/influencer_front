'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/common/Header';
import HomepageInteractive from './components/HomepageInteractive';
import { authService } from '@/services/authService';

export default function Homepage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect authenticated users to their dashboard
    if (authService.isAuthenticated()) {
      router.push('/professional-dashboards');
    }
  }, [router]);

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="pt-16">
        <HomepageInteractive />
      </div>
    </main>
  );
}