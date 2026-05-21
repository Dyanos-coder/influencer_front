'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error boundary:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-lg w-full rounded-2xl border border-border bg-card p-8 shadow-warm-md text-center">
        <p className="inline-flex items-center rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
          Erreur de page
        </p>

        <h2 className="mt-4 text-2xl font-headline font-bold text-text-primary">
          Une erreur est survenue
        </h2>

        <p className="mt-3 text-sm text-text-secondary">
          Le contenu n'a pas pu etre charge correctement. Vous pouvez reessayer sans quitter la page.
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
            className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-text-primary hover:bg-muted transition-colors"
          >
            Retour accueil
          </a>
        </div>
      </div>
    </div>
  );
}