import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import { OFFERS } from "@/lib/catalog";
import { KIND_LABELS, formatEUR } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Services & tarifs",
  description: "Sites, landing pages, e-commerce, apps mobiles, dashboards, outils IA, identité visuelle et API. Prix fixes affichés.",
};

export default function ServicesPage() {
  return (
    <PageShell eyebrow="services" title="Tout ce qu'il faut pour" accent="exister en ligne."
      intro="Chaque prestation a un prix fixe et un délai garanti. Combinez-les librement : chaque module est confié à un développeur spécialisé, en parallèle.">
      <nav aria-label="Aller à un service" className="flex flex-wrap gap-2 mb-12">
        {OFFERS.map((o) => (
          <a key={o.kind} href={`#${o.kind}`} className="chip hover:text-fg text-[12px]">{KIND_LABELS[o.kind].emoji} {o.title}</a>
        ))}
      </nav>

      <div className="space-y-8">
        {OFFERS.map((o) => (
          <article key={o.kind} id={o.kind} className="card p-7 md:p-9 scroll-mt-24">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-[300px] shrink-0">
                <div className="text-4xl mb-4" aria-hidden>{KIND_LABELS[o.kind].emoji}</div>
                <h2 className="font-display font-black text-[28px] text-fg tracking-[-0.02em] leading-tight">{o.title}</h2>
                <p className="mt-2 text-fg-3">{o.pitch}</p>
                <ul className="mt-5 space-y-1.5 text-[13px] text-fg-2">
                  {o.includes.map((i) => <li key={i} className="flex gap-2"><span className="text-teal">✓</span>{i}</li>)}
                </ul>
                <Link href={`/commander?service=${o.kind}`} className="btn-primary mt-6 inline-flex">Configurer →</Link>
              </div>

              <div className="flex-1 min-w-0 space-y-6">
                <div className="grid sm:grid-cols-3 gap-3">
                  {o.tiers.map((t) => (
                    <div key={t.id} className="rounded-byu border border-border p-5 bg-elevated/40">
                      <div className="mono-label">{t.label}</div>
                      <div className="mt-2 font-display font-black text-[26px] text-fg leading-none">{formatEUR(t.price)}</div>
                      <div className="mt-2 text-[13px] text-fg-3">{t.detail}</div>
                      <div className="mt-3 font-mono text-[12px] text-teal">livré en {t.days} j</div>
                    </div>
                  ))}
                </div>
                {o.addons.length > 0 && (
                  <div>
                    <div className="mono-label mb-3">options</div>
                    <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
                      {o.addons.map((a) => (
                        <li key={a.id} className="flex justify-between gap-3 border-b border-border/60 pb-2">
                          <span className="text-fg-2">{a.label}{a.detail && <span className="text-fg-4"> — {a.detail}</span>}</span>
                          <span className="font-mono text-fg whitespace-nowrap">+{formatEUR(a.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-8 text-[13px] text-fg-4">
        Prix indiqués hors frais de service BYU (5 %). Livraison express disponible sur toutes les prestations (+30 %, délai réduit de 40 %).
      </p>
    </PageShell>
  );
}
