import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";

const LINKS = {
  Produit: [
    { href: "/services",          label: "Services" },
    { href: "/comment-ca-marche", label: "Comment ça marche" },
    { href: "/commander",         label: "Tarifs & commande" },
    { href: "/faq",               label: "FAQ" },
  ],
  Communauté: [
    { href: "/developpeurs",  label: "Les développeurs" },
    { href: "/inscription?role=dev", label: "Devenir dev BYU" },
    { href: "/a-propos",      label: "À propos" },
    { href: "/contact",       label: "Contact" },
  ],
  Légal: [
    { href: "/legal#mentions", label: "Mentions légales" },
    { href: "/legal#cgu",      label: "CGU / CGV" },
    { href: "/legal#confidentialite", label: "Confidentialité" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="container-xl py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-7 w-7 rounded-byuS bg-violet flex items-center justify-center">
                <span className="font-display font-black text-white text-[12px]">B</span>
              </div>
              <span className="font-display font-black text-[17px] text-fg">{SITE_NAME}</span>
            </div>
            <p className="text-[13px] text-fg-3 leading-relaxed max-w-[200px]">
              La marketplace IA qui livre votre projet digital en quelques jours.
            </p>
            <p className="mt-4 font-mono text-[10px] text-fg-4 uppercase tracking-[0.2em]">
              {SITE_TAGLINE}
            </p>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([cat, links]) => (
            <div key={cat}>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-4 mb-4">{cat}</p>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[13px] text-fg-3 hover:text-fg transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-fg-4">
            © {new Date().getFullYear()} {SITE_NAME} — Tous droits réservés
          </p>
          <p className="font-mono text-[11px] text-fg-4">
            commission.unique = 5% · escrow.stripe = true · délai.garanti = true
          </p>
        </div>
      </div>
    </footer>
  );
}
