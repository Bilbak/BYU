"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function UserMenu({
  displayName,
  email,
  role,
}: {
  displayName: string;
  email: string;
  role: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const initial = (displayName || email)[0]?.toUpperCase() ?? "?";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu utilisateur"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-byuS border border-border bg-elev hover:border-borderStrong hover:bg-elev2 px-2 py-1.5 transition-colors"
      >
        <span className="h-6 w-6 rounded-full bg-violet/20 border border-violet/30 text-violet font-mono text-xs font-bold flex items-center justify-center">
          {initial}
        </span>
        <span className="hidden sm:inline text-[13px] text-fg2 font-medium max-w-[120px] truncate">
          {displayName || email.split("@")[0]}
        </span>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
          <path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="text-fg3" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 panel p-1.5 z-50 shadow-pop"
        >
          <div className="px-3 py-2.5 border-b border-border mb-1">
            <div className="text-[13px] font-semibold text-fg truncate">
              {displayName || email.split("@")[0]}
            </div>
            <div className="text-[11.5px] text-fg3 font-mono truncate">{email}</div>
            <span className="inline-flex mt-1.5 chip-glow">{role}</span>
          </div>

          {role === "dev" ? (
            <>
              <Item href="/dev" label="Dev dashboard" icon="📊" onClick={() => setOpen(false)} />
              <Item href="/dev/missions" label="Missions" icon="⚡" onClick={() => setOpen(false)} />
              <Item href="/dev/earnings" label="Gains" icon="💰" onClick={() => setOpen(false)} />
              <Item href="/dev/reviews" label="Avis clients" icon="⭐" onClick={() => setOpen(false)} />
              <Item href="/dev/profile" label="Profil dev" icon="👤" onClick={() => setOpen(false)} />
            </>
          ) : (
            <>
              <Item href="/compte" label="Mes projets" icon="📦" onClick={() => setOpen(false)} />
              <Item href="/nouveau-projet" label="Nouveau projet" icon="✨" onClick={() => setOpen(false)} />
            </>
          )}
          <Item href="/compte/settings" label="Paramètres" icon="⚙️" onClick={() => setOpen(false)} />
          <div className="h-px bg-border my-1" />
          <form action="/auth/deconnexion" method="post">
            <button
              type="submit"
              role="menuitem"
              className="w-full text-left px-3 py-2 rounded-byuS text-rose hover:bg-rose/10 text-[13px] font-medium flex items-center gap-2"
            >
              <span>↪</span>
              <span>Déconnexion</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function Item({
  href,
  label,
  icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 rounded-byuS text-[13px] text-fg2 hover:bg-elev hover:text-fg"
    >
      <span className="w-5 text-center">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
