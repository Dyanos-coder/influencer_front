'use client';

import { useState, useRef, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';
import { ALL_COUNTRIES } from '@/data/countries';

interface CountrySelectProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function CountrySelect({ value, onChange, placeholder = "Sélectionner...", className = "" }: CountrySelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const filteredCountries = ALL_COUNTRIES.filter(c =>
        c.toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearch(''); // Reset search on close
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const handleSelect = (country: string) => {
        onChange(country);
        setIsOpen(false);
        setSearch('');
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-left flex items-center justify-between focus:ring-2 focus:ring-brand-accent focus:outline-none transition-all hover:bg-muted/50"
            >
                <span className={value ? "text-text-primary" : "text-text-secondary"}>
                    {value || placeholder}
                </span>
                <Icon name="ChevronDownIcon" size={16} className={`text-text-secondary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                    <div className="p-2 border-b border-border bg-muted/30">
                        <div className="relative">
                            <Icon name="MagnifyingGlassIcon" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                            <input
                                ref={inputRef}
                                type="text"
                                className="w-full pl-9 pr-3 py-1.5 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-brand-primary"
                                placeholder="Rechercher..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                    <ul className="max-h-60 overflow-y-auto py-1">
                        {filteredCountries.length > 0 ? (
                            filteredCountries.map((country) => (
                                <li
                                    key={country}
                                    onClick={() => handleSelect(country)}
                                    className={`px-4 py-2 text-sm cursor-pointer hover:bg-brand-primary/10 hover:text-brand-primary transition-colors ${value === country ? 'bg-brand-primary/5 text-brand-primary font-medium' : 'text-text-primary'}`}
                                >
                                    {country}
                                </li>
                            ))
                        ) : (
                            <li className="px-4 py-3 text-sm text-text-secondary text-center italic">
                                Aucun pays trouvé
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}