import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/index.css';
import AuthGuard from '@/components/auth/AuthGuard';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import brandLogo from '@/assets/logo.png';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Clap influence',
  description: 'Web platform for influencer marketing campaigns',
  icons: {
    icon: [
      { url: brandLogo.src, type: 'image/png' }
    ],
    shortcut: [
      { url: brandLogo.src, type: 'image/png' }
    ],
    apple: [
      { url: brandLogo.src, type: 'image/png' }
    ]
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <LanguageProvider>
            <AuthGuard>
              {children}
            </AuthGuard>
          </LanguageProvider>
        </ThemeProvider>

      </body>
    </html>
  );
}