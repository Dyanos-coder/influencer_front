'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'fr' | 'en';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translations dictionary
const translations: Record<Language, Record<string, string>> = {
    fr: {
        // Navigation
        'nav.dashboard': 'Dashboard',
        'nav.discover': 'Discover Influencers',
        'nav.campaign': 'Create Campaign',
        'nav.messages': 'Messages',
        'nav.insights': 'Market Insights',
        'nav.profile': 'Profil',
        'nav.home': 'Accueil',

        // Auth
        'auth.login': 'Connexion',
        'auth.register': 'Inscription',
        'auth.logout': 'Se déconnecter',
        'auth.email': 'Email',
        'auth.password': 'Mot de passe',
        'auth.welcome_back': 'Bon retour parmi nous !',
        'auth.create_account': 'Créer un compte',

        // Common
        'common.loading': 'Chargement...',
        'common.save': 'Enregistrer',
        'common.cancel': 'Annuler',
        'common.confirm': 'Confirmer',
    },
    en: {
        // Navigation
        'nav.dashboard': 'Dashboard',
        'nav.discover': 'Discover Influencers',
        'nav.campaign': 'Create Campaign',
        'nav.messages': 'Messages',
        'nav.insights': 'Market Insights',
        'nav.profile': 'Profile',
        'nav.home': 'Home',

        // Auth
        'auth.login': 'Login',
        'auth.register': 'Sign Up',
        'auth.logout': 'Logout',
        'auth.email': 'Email',
        'auth.password': 'Password',
        'auth.welcome_back': 'Welcome back!',
        'auth.create_account': 'Create Account',

        // Common
        'common.loading': 'Loading...',
        'common.save': 'Save',
        'common.cancel': 'Cancel',
        'common.confirm': 'Confirm',
    },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>('fr');

    useEffect(() => {
        // Load language from localStorage
        const savedLang = localStorage.getItem('language') as Language;
        if (savedLang && (savedLang === 'fr' || savedLang === 'en')) {
            setLanguageState(savedLang);
        }
    }, []);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('language', lang);
    };

    const t = (key: string): string => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}