'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global app error boundary:', error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="min-h-screen bg-background text-text-primary">
        <main className="min-h-screen flex items-center justify-center px-4 py-12">
          <section className="max-w-xl w-full rounded-2xl border border-border bg-card p-8 shadow-warm-md text-center">
            <p className="inline-flex items-center rounded-full border border-error/30 bg-error/10 px-3 py-1 text-xs font-semibold text-error">
              Erreur critique
            </p>

            <h1 className="mt-4 text-3xl font-headline font-bold">
              Impossible d'afficher l'application
            </h1>

            <p className="mt-3 text-sm text-text-secondary">
              Une erreur globale est detectee. Essayez de relancer l'affichage ou de revenir a l'accueil.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={reset}
                className="inline-flex items-center justify-center rounded-lg bg-brand-accent px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all"
              >
                Reessayer
              </button>
              <a
                href="/"
                className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted transition-colors"
              >
                Retour accueil
              </a>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}