'use client';

import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import brandLogo from '@/assets/clapinfluence logo.png';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const footerLinks = {
        platform: [
            { label: 'Find Influencers', href: '/influencer-discovery-engine' },
            { label: 'Market Insights', href: '/market-insights-portal' },
            { label: 'Success Stories', href: '#' },
            { label: 'Pricing', href: '#' },
        ],
        company: [
            { label: 'About Us', href: '#' },
            { label: 'Careers', href: '#' },
            { label: 'Press', href: '#' },
            { label: 'Contact', href: '#' },
        ],
        legal: [
            { label: 'Privacy Policy', href: '#' },
            { label: 'Terms of Service', href: '#' },
            { label: 'Cookie Policy', href: '#' },
        ],
        social: [
            { icon: 'HashtagIcon', href: '#', label: 'Twitter' },
            { icon: 'CameraIcon', href: '#', label: 'Instagram' },
            { icon: 'VideoCameraIcon', href: '#', label: 'LinkedIn' }, // Mapping VideoCamera to generic "media" icon if LinkedIn specific missing
        ]
    };

    return (
        <footer className="bg-card border-t border-border pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="lg:col-span-4 space-y-6">
                        <Link href="/" className="flex items-center space-x-3">
                            <Image
                                src={brandLogo}
                                alt="Clap Influence logo"
                                width={40}
                                height={40}
                                className="h-10 w-auto object-contain"
                            />
                            <span className="text-2xl font-headline font-bold text-text-primary">
                                Clap Influence
                            </span>
                        </Link>
                        <p className="text-text-secondary leading-relaxed max-w-sm">
                            The premier B2B platform connecting West African influencers with businesses.
                            Built for authenticity, performance, and growth.
                        </p>
                        <div className="flex space-x-4">
                            {footerLinks.social.map((social, index) => (
                                <Link
                                    key={index}
                                    href={social.href}
                                    className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-text-secondary hover:bg-brand-primary hover:text-white transition-all duration-300"
                                    aria-label={social.label}
                                >
                                    <Icon name={social.icon as any} size={20} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Links Columns */}
                    <div className="lg:col-span-2 space-y-6">
                        <h4 className="font-bold text-text-primary">Platform</h4>
                        <ul className="space-y-3">
                            {footerLinks.platform.map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="text-text-secondary hover:text-brand-primary transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <h4 className="font-bold text-text-primary">Company</h4>
                        <ul className="space-y-3">
                            {footerLinks.company.map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="text-text-secondary hover:text-brand-primary transition-colors">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter Column */}
                    <div className="lg:col-span-4 space-y-6">
                        <h4 className="font-bold text-text-primary">Stay Updated</h4>
                        <p className="text-text-secondary text-sm">
                            Subscribe to our newsletter for the latest market insights and platform updates.
                        </p>
                        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
                            <div className="relative">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-brand-primary text-white text-sm font-bold rounded-md hover:bg-opacity-90 transition-opacity"
                                >
                                    Subscribe
                                </button>
                            </div>
                            <p className="text-xs text-text-tertiary">
                                By subscribing, you agree to our Privacy Policy and consent to receive updates.
                            </p>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-text-secondary text-sm">
                        © {currentYear} Clap Influence. Tous droits réservés.
                    </p>
                    <div className="flex space-x-6">
                        {footerLinks.legal.map((link, index) => (
                            <Link
                                key={index}
                                href={link.href}
                                className="text-sm text-text-secondary hover:text-brand-primary transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;