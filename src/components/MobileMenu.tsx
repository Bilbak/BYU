"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/services", label: "Services" },
  { href: "/comment-ca-marche", label: "Process" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/developpeurs", label: "Développeurs" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export default function MobileMenu({
  isAuthed,
  role,
}: {
  isAuthed: boolean;
  role?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-byuXS border border-border hover:border-borderStrong text-fg2 hover:text-fg"
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <div
          className="lg:hidden fixed inset-0 top-[89px] z-40 bg-bg/95 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation mobile"
        >
          <div className="container-xl py-6">
            <nav aria-label="Navigation principale" className="space-y-1">
              {NAV.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 rounded-byuS text-fg hover:bg-elev text-[15px] font-medium border border-transparent hover:border-border"
                >
                  {it.label}
                </Link>
              ))}
            </nav>

            <div className="h-px bg-border my-6" />

            {isAuthed ? (
              <div className="space-y-2">
                {role === "dev" ? (
                  <Link
                    href="/dev"
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 rounded-byuS bg-elev text-fg font-semibold border border-border"
                  >
                    Dev dashboard →
                  </Link>
                ) : (
                  <Link
                    href="/compte"
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 rounded-byuS bg-elev text-fg font-semibold border border-border"
                  >
                    Mon compte →
                  </Link>
                )}
                <Link
                  href="/nouveau-projet"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full"
                >
                  Nouveau projet →
                </Link>
                <form action="/auth/deconnexion" method="post">
                  <button type="submit" className="btn-ghost w-full">
                    Déconnexion
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  href="/connexion"
                  onClick={() => setOpen(false)}
                  className="btn-ghost w-full"
                >
                  Connexion
                </Link>
                <Link
                  href="/inscription"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full"
                >
                  Créer un compte →
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
