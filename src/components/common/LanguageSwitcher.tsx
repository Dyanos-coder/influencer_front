'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import Icon from '@/components/ui/AppIcon';
import { useState, useRef, useEffect } from 'react';

export default function LanguageSwitcher() {
    const { language, setLanguage } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-text-primary"
                aria-label="Change language"
            >
                <Icon name="LanguageIcon" size={20} />
                <span className="text-sm font-medium uppercase">{language}</span>
                <Icon name={isOpen ? 'ChevronUpIcon' : 'ChevronDownIcon'} size={16} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-warm-lg overflow-hidden z-50">
                    <button
                        onClick={() => {
                            setLanguage('fr');
                            setIsOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3 text-left hover:bg-muted transition-colors ${language === 'fr' ? 'bg-brand-accent/10 text-brand-accent font-bold' : 'text-text-primary'
                            }`}
                    >
                        <span className="flex items-center gap-3">
                            <span className="text-2xl">🇫🇷</span>
                            <span>Français</span>
                        </span>
                        {language === 'fr' && <Icon name="CheckIcon" size={20} />}
                    </button>
                    <button
                        onClick={() => {
                            setLanguage('en');
                            setIsOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3 text-left hover:bg-muted transition-colors ${language === 'en' ? 'bg-brand-accent/10 text-brand-accent font-bold' : 'text-text-primary'
                            }`}
                    >
                        <span className="flex items-center gap-3">
                            <span className="text-2xl">🇬🇧</span>
                            <span>English</span>
                        </span>
                        {language === 'en' && <Icon name="CheckIcon" size={20} />}
                    </button>
                </div>
            )}
        </div>
    );
}