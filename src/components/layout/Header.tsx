"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { SITE_NAME } from "@/lib/constants";

const NAV = [
  { href: "/services",             label: "Services" },
  { href: "/comment-ca-marche",    label: "Comment ça marche" },
  { href: "/developpeurs",         label: "Développeurs" },
  { href: "/tarifs",               label: "Tarifs" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(5,5,7,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(28,32,64,0.6)" : "1px solid transparent",
      }}
    >
      <div className="container-xl flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="BYU — Accueil">
          <div className="relative h-8 w-8 rounded-byuS bg-violet flex items-center justify-center overflow-hidden">
            <span className="font-display font-black text-white text-[13px] leading-none z-10">B</span>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-lt to-violet-dk opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <span className="font-display font-black text-[18px] text-fg tracking-[-0.02em]">
            {SITE_NAME}
          </span>
          <span className="hidden sm:block font-mono text-[9px] text-fg-4 uppercase tracking-[0.25em] border border-border/60 rounded px-1.5 py-0.5 mt-0.5">
            BY YOU
          </span>
        </Link>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-[13.5px] text-fg-3 hover:text-fg transition-colors duration-200 font-medium"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/compte" className="btn-outline text-[13px] py-2 px-4">
              Mon espace →
            </Link>
          ) : (
            <>
              <Link href="/connexion" className="hidden sm:block text-[13.5px] text-fg-3 hover:text-fg transition-colors font-medium">
                Connexion
              </Link>
              <Link href="/nouveau-projet" className="btn-primary text-[13px] py-2 px-4">
                Démarrer →
              </Link>
            </>
          )}

          {/* Mobile menu button */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-1.5"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            <span className={`block h-px w-5 bg-fg-2 transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
            <span className={`block h-px w-5 bg-fg-2 transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-px w-5 bg-fg-2 transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-bg/95 backdrop-blur-xl px-5 py-4 flex flex-col gap-3">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-[15px] text-fg-2 py-1.5" onClick={() => setMenuOpen(false)}>
              {n.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-border flex flex-col gap-2">
            {user ? (
              <Link href="/compte" className="btn-outline text-[14px] justify-center" onClick={() => setMenuOpen(false)}>Mon espace →</Link>
            ) : (
              <>
                <Link href="/connexion" className="btn-outline text-[14px] justify-center" onClick={() => setMenuOpen(false)}>Connexion</Link>
                <Link href="/nouveau-projet" className="btn-primary text-[14px] justify-center" onClick={() => setMenuOpen(false)}>Démarrer →</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
