import type { Metadata } from "next";
import DevCardLive from "@/components/DevCardLive";
import CTA from "@/components/CTA";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Devs",
  description: "Des freelances vérifiés, notés et spécialisés par type de projet.",
};

export default function DevsPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// developers · live</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">
            <span className="gradient-text">127</span> développeurs.
            <br />
            Tous vérifiés.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Minimum 4★ de moyenne, portfolio vérifié, disponibilité réelle.
            Les profils ci-dessous sont directement tirés de notre base de
            production.
          </p>
        </div>
      </section>

      <section className="container-xl py-14">
        <DevCardLive limit={16} />

        <div className="mt-14 card p-8 md:p-10 grid md:grid-cols-2 gap-8 items-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-violet/15 blur-3xl" />
          <div className="relative">
            <p className="eyebrow">// for developers</p>
            <h2 className="h2 mt-4">Rejoignez la marketplace.</h2>
            <p className="mt-3 text-fg3 text-[14.5px]">
              Recevez des missions payées automatiquement, sans prospection.
              Vous acceptez ou refusez en 60 secondes.
            </p>
            <ul className="mt-5 space-y-2 text-[13.5px] text-fg2">
              {[
                "Paiement garanti via escrow",
                "Missions pré-qualifiées par l'IA",
                "Fixez vos tarifs et vos catégories",
                "Pas d'exclusivité, pas d'obligation",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-teal" />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              href="/inscription?role=dev"
              className="btn-secondary mt-6 inline-flex"
            >
              Devenir dev BYU →
            </Link>
          </div>

          <div className="relative rounded-byu bg-bg border border-border p-6 overflow-hidden">
            <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-teal/15 blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="mono-label">mission.incoming</span>
                <span className="chip text-teal border-teal/30 bg-teal/10">
                  <span className="live-dot" />
                  LIVE
                </span>
              </div>
              <div className="mt-4 text-[20px] font-display font-bold text-fg">
                Dashboard admin — SaaS B2B
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <span className="chip-glow">/dash</span>
                <span className="chip">React</span>
                <span className="chip">Supabase</span>
                <span className="chip">Tailwind</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 font-mono text-[12px]">
                <div className="rounded-byuS bg-elev border border-border p-3">
                  <div className="text-fg4 text-[10px] uppercase">Prix</div>
                  <div className="text-lime font-bold text-[15px]">2 390€</div>
                </div>
                <div className="rounded-byuS bg-elev border border-border p-3">
                  <div className="text-fg4 text-[10px] uppercase">Durée</div>
                  <div className="text-fg font-bold text-[15px]">8 j</div>
                </div>
                <div className="rounded-byuS bg-elev border border-border p-3">
                  <div className="text-fg4 text-[10px] uppercase">Score</div>
                  <div className="text-violet font-bold text-[15px]">92</div>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <button className="flex-1 rounded-byuS bg-teal text-bg font-semibold py-2.5 text-[13px] font-mono">
                  ACCEPTER · 58s
                </button>
                <button className="flex-1 rounded-byuS bg-elev border border-border text-fg2 font-semibold py-2.5 text-[13px] font-mono">
                  REFUSER
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
