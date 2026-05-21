'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import { authService } from '@/services/authService';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import brandLogo from '@/assets/clapinfluence logo.png';

interface HeaderProps {
  className?: string;
}

const Header = ({ className = '' }: HeaderProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

  useEffect(() => {
    // Check auth state on mount and when interactions happen
    const checkAuth = () => {
      const token = authService.getToken();
      const role = localStorage.getItem('userRole');
      setIsAuthenticated(!!token);
      setUserRole(role);
    };

    checkAuth();

    // Listen for storage events (e.g. login/logout in other tabs or components)
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogoutClick = () => {
    setShowLogoutConfirmation(true);
    setIsMobileMenuOpen(false);
  };

  const confirmLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUserRole(null);
    router.push('/auth/login');
    setShowLogoutConfirmation(false);
  };

  // Define Navigation Items based on Role - Reordered as requested
  // Order for companies: Dashboard, Discover Influencer, Campagnes, Messages, Événements, Profile
  const companyNavItems = [
    { label: 'Dashboard', href: '/professional-dashboards', icon: 'ChartBarIcon' },
    { label: 'Influenceurs', href: '/influencer-discovery-engine', icon: 'MagnifyingGlassIcon' },
    { label: 'Campagnes', href: '/campaign-creation-studio', icon: 'MegaphoneIcon' },
    { label: 'Messages', href: '/messaging-hub', icon: 'ChatBubbleLeftRightIcon' },
    { label: 'Événements', href: '/market-insights-portal', icon: 'CalendarIcon' },
    { label: 'Profil', href: '/profile', icon: 'UserCircleIcon' },
  ];

  const influencerNavItems = [
    { label: 'Dashboard', href: '/professional-dashboards', icon: 'ChartBarIcon' },
    { label: 'Campagnes', href: '/campaigns', icon: 'MegaphoneIcon' },
    { label: 'Messages', href: '/messaging-hub', icon: 'ChatBubbleLeftRightIcon' },
    { label: 'Événements', href: '/market-insights-portal', icon: 'CalendarIcon' },
    { label: 'Profil', href: '/profile', icon: 'UserCircleIcon' },
  ];

  const adminNavItems = [
    { label: 'Admin Dashboard', href: '/admin', icon: 'ShieldCheckIcon' },
    { label: 'Utilisateurs', href: '/admin/users', icon: 'UsersIcon' },
    { label: 'Campagnes', href: '/admin/campaigns', icon: 'MegaphoneIcon' },
    { label: 'Plaintes', href: '/admin/complaints', icon: 'ExclamationTriangleIcon' },
    { label: 'Profil', href: '/admin/profile', icon: 'UserCircleIcon' },
  ];

  // Determine which items to show
  let navItems: typeof companyNavItems = [];
  if (isAuthenticated) {
    if (userRole === 'company') {
      navItems = companyNavItems;
    } else if (userRole === 'influencer') {
      navItems = influencerNavItems;
    } else if (userRole === 'admin') {
      navItems = adminNavItems;
    }
  } else {
    // Public / Visitor items - Hidden as per request
    navItems = [];
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (isMoreMenuOpen) setIsMoreMenuOpen(false);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 bg-card shadow-md ${className}`}>
      {/* Logout Confirmation Modal */}
      {showLogoutConfirmation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-warm-lg max-w-sm w-full p-6 transform transition-all scale-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mb-4 text-error">
                <Icon name="ArrowRightOnRectangleIcon" size={24} />
              </div>
              <h3 className="text-xl font-headline font-bold text-text-primary mb-2">Se déconnecter ?</h3>
              <p className="text-text-secondary mb-6 text-sm">
                Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez vous reconnecter pour accéder à votre compte.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setShowLogoutConfirmation(false)}
                  className="flex-1 px-4 py-2 border border-border rounded-lg text-text-primary font-medium hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmLogout}
                  className="flex-1 px-4 py-2 bg-error text-white rounded-lg font-medium hover:bg-error/90 transition-colors shadow-sm"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="w-full">
        <div className="flex items-center justify-between h-16 px-4 lg:px-8">
          <Link href={isAuthenticated ? "/professional-dashboards" : "/homepage"} className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <Image
              src={brandLogo}
              alt="Clap Influence logo"
              width={40}
              height={40}
              className="h-10 w-auto object-contain"
              priority
            />
 
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-body font-medium transition-all duration-200 ${isActive
                    ? 'bg-brand-accent/10 text-brand-accent font-bold'
                    : 'text-text-primary hover:bg-muted hover:text-brand-accent'
                    }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center space-x-3">
            <ThemeToggle />
            <LanguageSwitcher />

            {!isAuthenticated ? (
              <>
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-sm font-cta font-medium text-text-primary hover:text-primary transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  href="/auth/register"
                  className="px-6 py-2 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg hover:scale-105 transition-all duration-200"
                >
                  Commencer
                </Link>
              </>
            ) : (
              <button
                onClick={handleLogoutClick}
                className="px-4 py-2 text-sm font-cta font-medium text-error hover:bg-error/10 rounded-lg transition-colors flex items-center gap-2"
              >
                <Icon name="ArrowRightOnRectangleIcon" size={18} variant="outline" />
                <span>Se déconnecter</span>
              </button>
            )}
          </div>

          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Icon name={isMobileMenuOpen ? 'XMarkIcon' : 'Bars3Icon'} size={24} variant="outline" />
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-card border-t border-border">
            <nav className="px-4 py-4 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-body font-medium transition-all ${isActive
                      ? 'bg-brand-accent/10 text-brand-accent font-bold'
                      : 'text-text-primary hover:bg-muted hover:text-brand-accent'
                      }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="px-4 pb-4 pt-2 space-y-2 border-t border-border">
              {!isAuthenticated ? (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full px-4 py-3 text-center text-sm font-cta font-medium text-text-primary border border-border rounded-lg hover:bg-muted transition-colors"
                  >
                    Se connecter
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full px-4 py-3 text-center bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg transition-all"
                  >
                    Commencer
                  </Link>
                </>
              ) : (
                <button
                  onClick={handleLogoutClick}
                  className="block w-full px-4 py-3 text-center text-sm font-cta font-bold text-error border border-error/20 bg-error/5 rounded-lg hover:bg-error/10 transition-colors"
                >
                  Se déconnecter
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;