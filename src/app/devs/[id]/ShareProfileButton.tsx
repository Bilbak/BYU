"use client";

import { useState } from "react";

export default function ShareProfileButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={handleCopy}
        className="btn-ghost inline-flex items-center gap-2"
        aria-label="Copier le lien de ce profil"
      >
        {copied ? (
          <>
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden
            >
              <path
                d="m4 10.5 4 4 8-9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-teal"
              />
            </svg>
            <span className="text-teal">Lien copié</span>
          </>
        ) : (
          <>
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden
            >
              <path
                d="M8 12a3 3 0 0 0 4.24 0l3.54-3.54a3 3 0 1 0-4.24-4.24L10 5.76M12 8a3 3 0 0 0-4.24 0l-3.54 3.54a3 3 0 1 0 4.24 4.24L10 14.24"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Partager ce profil
          </>
        )}
      </button>
      {copied && (
        <span
          role="status"
          aria-live="polite"
          className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-byuS bg-elev2 border border-border px-3 py-1.5 font-mono text-[10.5px] text-teal animate-rise"
        >
          URL copiée dans le presse-papier
        </span>
      )}
    </div>
  );
}
