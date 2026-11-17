import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import { FAQ } from "@/lib/constants";
import { MAX_REVISIONS } from "@/lib/catalog";

export const metadata: Metadata = { title: "FAQ", description: "Toutes les réponses sur les prix, le paiement, les délais et les développeurs BYU." };

const EXTRA = [
  { q: "Combien de révisions sont incluses ?", a: `${MAX_REVISIONS} révisions par module. Au-delà, notre équipe intervient pour arbitrer avec vous et le développeur.` },
  { q: "Puis-je commander un projet qui n'est pas dans le catalogue ?", a: "Oui : choisissez « Autre projet / sur mesure » dans le configurateur, décrivez votre besoin et recevez un devis détaillé sous 24 h. Rien à payer avant d'avoir accepté le devis." },
  { q: "Puis-je annuler ?", a: "Tant que vous n'avez pas payé, vous pouvez annuler en un clic depuis votre espace. Après paiement, contactez-nous : les modules non démarrés sont remboursés." },
];

export default function FaqPage() {
  const items = [...FAQ, ...EXTRA];
  // Données structurées FAQPage pour le référencement.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <PageShell eyebrow="faq" title="Questions" accent="fréquentes." narrow>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="space-y-3">
        {items.map((f) => (
          <details key={f.q} className="card p-6 group">
            <summary className="cursor-pointer list-none flex justify-between items-center gap-4 font-display font-bold text-[17px] text-fg">
              {f.q}
              <span className="text-violet transition-transform group-open:rotate-45 text-[22px] leading-none" aria-hidden>+</span>
            </summary>
            <p className="mt-4 text-[15px] text-fg-3 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-fg-3">Pas trouvé votre réponse ? <Link href="/contact" className="text-violet hover:underline">Écrivez-nous</Link>.</p>
    </PageShell>
  );
}
