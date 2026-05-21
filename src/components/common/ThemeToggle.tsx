'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Icon from '@/components/ui/AppIcon';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-text-secondary hover:bg-muted hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-accent/20"
            aria-label={theme === 'light' ? "Activer le mode sombre" : "Activer le mode clair"}
            title={theme === 'light' ? "Mode sombre" : "Mode clair"}
        >
            {theme === 'light' ? (
                <Icon name="MoonIcon" size={20} />
            ) : (
                <Icon name="SunIcon" size={20} />
            )}
        </button>
    );
}