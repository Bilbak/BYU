import type { Metadata } from "next";
import Link from "next/link";
import { SERVICES, formatEUR } from "@/lib/constants";
import CTA from "@/components/CTA";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Sites, apps, landings, e-shops, dashboards, IA, branding, API — le catalogue BYU.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// services · catalog</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">
            Tout ce que vous pouvez{" "}
            <span className="gradient-text">commander</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Chaque catégorie est maîtrisée par un pool de développeurs
            spécialisés. Prix garanti, délai ferme, révisions incluses.
          </p>
        </div>
      </section>

      <section className="container-xl py-14 space-y-5">
        {SERVICES.map((s, i) => (
          <article
            key={s.kind}
            id={s.kind}
            className="card p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-10 scroll-mt-20"
          >
            <div
              className="md:w-64 shrink-0 rounded-byuS p-6 flex flex-col justify-between border"
              style={{ background: s.bg, color: s.fg, borderColor: `${s.fg}22` }}
            >
              <div className="flex items-start justify-between">
                <div className="text-5xl">{s.emoji}</div>
                <span className="font-mono text-[10px] opacity-70 tracking-[0.2em]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-80">
                  /{s.kind}
                </div>
                <div className="font-display font-black text-xl mt-1">{s.title}</div>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap font-mono text-[11.5px]">
                <span className="chip">
                  FROM <b className="text-fg ml-1">{formatEUR(s.priceFrom)}</b>
                </span>
                <span className="chip">UP TO {formatEUR(s.priceTo)}</span>
                <span className="chip text-teal border-teal/30">⏱ {s.etaDays}</span>
              </div>
              <h2 className="mt-4 text-[22px] md:text-[26px] font-display font-bold tracking-tight text-fg">
                {s.subtitle}
              </h2>

              <ul className="mt-5 grid sm:grid-cols-2 gap-2">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13.5px] text-fg2">
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-violet" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex gap-3">
                <Link href="/nouveau-projet" className="btn-primary">
                  Commander
                </Link>
                <Link href={`/tarifs#${s.kind}`} className="btn-ghost">
                  Tarif détaillé →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <CTA />
    </>
  );
}
