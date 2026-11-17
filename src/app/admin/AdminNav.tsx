"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const LINKS = [
  { href: "/admin", label: "Vue d'ensemble" },
  { href: "/admin/projets", label: "Projets" },
  { href: "/admin/versements", label: "Versements" },
  { href: "/admin/utilisateurs", label: "Utilisateurs" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 p-1 rounded-byu border border-border bg-elevated overflow-x-auto" aria-label="Back-office">
      {LINKS.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
            className={clsx("px-4 py-2 rounded-byuS text-[13px] whitespace-nowrap transition-colors",
              active ? "bg-violet text-white" : "text-fg-3 hover:text-fg")}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
