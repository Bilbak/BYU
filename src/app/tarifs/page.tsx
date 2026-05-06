import type { Metadata } from "next";
import Link from "next/link";
import { SERVICES, formatEUR } from "@/lib/constants";
import CTA from "@/components/CTA";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Prix transparents. Commission unique 5%. Zéro surprise.",
};

export default function TarifsPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// pricing</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">
            Transparent. <span className="gradient-text">Zéro surprise.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Un devis précis dès votre brief. Commission BYU :{" "}
            <span className="font-mono text-teal">5%</span> unique sur le total
            — le reste va aux développeurs.
          </p>
        </div>
      </section>

      <section className="container-xl py-14 grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s, i) => (
          <article
            key={s.kind}
            id={s.kind}
            className="card card-hover p-6 flex flex-col scroll-mt-20"
          >
            <div className="flex items-center justify-between">
              <div
                className="h-10 w-10 rounded-byuS flex items-center justify-center text-lg border"
                style={{ background: s.bg, color: s.fg, borderColor: `${s.fg}33` }}
              >
                {s.emoji}
              </div>
              <span className="font-mono text-[10px] text-fg4 tracking-[0.2em]">
                {String(i + 1).padStart(2, "0")} / 08
              </span>
            </div>

            <div className="mt-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-fg4">
                /{s.kind}
              </div>
              <div className="font-display font-bold text-lg text-fg">
                {s.title}
              </div>
            </div>

            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-3xl font-display font-black gradient-text">
                {formatEUR(s.priceFrom)}
              </span>
              <span className="text-fg3 text-sm font-mono">
                — {formatEUR(s.priceTo)}
              </span>
            </div>
            <div className="mt-1 text-[12.5px] font-mono text-teal">
              ⏱ {s.etaDays}
            </div>

            <ul className="mt-5 space-y-1.5 text-[13px] text-fg2">
              {s.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="mt-1.5 inline-block h-1 w-1 rounded-full bg-violet" />
                  {f}
                </li>
              ))}
            </ul>

            <Link href="/nouveau-projet" className="btn-primary mt-6 w-full">
              Commander →
            </Link>
          </article>
        ))}
      </section>

      <section className="container-xl pb-20">
        <div className="card p-8 md:p-10 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <p className="eyebrow">// always included</p>
            <h2 className="h2 mt-4">Toujours, sans frais cachés.</h2>
            <ul className="mt-7 grid sm:grid-cols-2 gap-3 text-[13.5px]">
              {[
                "Escrow Stripe",
                "Révisions incluses par module",
                "Support humain < 2h",
                "Suivi temps-réel dans l'espace",
                "Devis décomposé par l'IA",
                "Remboursement si non-livraison",
                "Cession des droits & sources",
                "Garantie bug 30 jours",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2 text-fg2">
                  <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-teal" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative rounded-byu bg-gradient-to-br from-violet/30 via-violet/10 to-transparent border border-violet/30 p-6 overflow-hidden">
            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-violet/30 blur-2xl" />
            <div className="relative">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-fg3">
                commission unique
              </div>
              <div className="text-[72px] font-display font-black mt-2 gradient-text leading-none">
                5%
              </div>
              <p className="text-fg2 mt-3 text-[13px] leading-relaxed">
                Une seule commission sur le total. Le reste finance les devs.
                Pas d'abonnement, pas de frais cachés.
              </p>
              <Link href="/nouveau-projet" className="btn-primary mt-6 w-full">
                Demander un devis →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
