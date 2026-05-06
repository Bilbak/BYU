"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[byu:error-boundary]", error);
  }, [error]);

  return (
    <section className="container-xl py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" aria-hidden />
      <div className="relative max-w-2xl">
        <div className="font-mono text-[11px] tracking-[0.22em] text-amber uppercase">
          $ runtime.error · something_broke
        </div>
        <h1 className="h1 mt-5">
          Oups, <span className="gradient-text">erreur côté serveur</span>.
        </h1>
        <p className="mt-5 text-[17px] text-fg2 max-w-xl">
          Une erreur inattendue est survenue. On a été notifiés — vous pouvez
          réessayer ou revenir à l'accueil.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={reset} className="btn-primary">
            Réessayer
          </button>
          <Link href="/" className="btn-ghost">
            Retour à l'accueil
          </Link>
        </div>

        {error.digest && (
          <div className="mt-10 card p-4 font-mono text-[12px] text-fg3 max-w-lg">
            <span className="mono-label block mb-1">error.digest</span>
            <code className="text-rose">{error.digest}</code>
          </div>
        )}
      </div>
    </section>
  );
}
