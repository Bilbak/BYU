import Link from "next/link";

export type Crumb = { href?: string; label: string };

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Fil d'ariane" className="breadcrumb mb-6">
      {items.map((c, i) => (
        <span key={i} className="inline-flex items-center gap-2">
          {c.href ? (
            <Link href={c.href} className="text-fg2 hover:text-fg">
              {c.label}
            </Link>
          ) : (
            <span className="text-fg" aria-current="page">
              {c.label}
            </span>
          )}
          {i < items.length - 1 && <span className="sep">/</span>}
        </span>
      ))}
    </nav>
  );
}
