import type { Metadata } from "next";
import Link from "next/link";
import { STEPS } from "@/lib/constants";
import CTA from "@/components/CTA";

export const metadata: Metadata = {
  title: "Process",
  description: "Le flow BYU en détail : brief → IA → devs → livraison.",
};

const FLOW = [
  {
    title: "Le brief, simple comme un SMS",
    text: "Décrivez ce que vous voulez construire, en français, sans jargon. Une phrase ou 3 paragraphes, peu importe. Uploadez des captures, liens Figma, ou docs existants si besoin.",
    highlight: "2 min",
  },
  {
    title: "L'IA décompose — vous voyez tout",
    text: "Notre orchestrateur produit un plan modulaire : liste de modules (site, design, API…), prix de chacun, durée estimée, ordre d'exécution. Ajustable avant validation.",
    highlight: "instantané",
  },
  {
    title: "Paiement en escrow Stripe",
    text: "Vous réglez le total. L'argent est bloqué, ni chez vous, ni chez le dev. Il est libéré module par module à la validation.",
    highlight: "Stripe escrow",
  },
  {
    title: "Dispatch Uber Eats aux devs",
    text: "Chaque module est offert au meilleur dev selon son score (skills + rating + dispo). Il a 60s pour accepter. Si timeout, on passe au suivant.",
    highlight: "60s / offre",
  },
  {
    title: "Exécution & suivi temps-réel",
    text: "Votre espace affiche l'avancement, le dev assigné, les messages, les previews. Révision possible à tout moment.",
    highlight: "live",
  },
  {
    title: "Livraison, validation, paiement",
    text: "Le dev soumet (repo, preview, doc). Vous validez → paiement libéré. Sinon, révision incluse. Tout reste tracé.",
    highlight: "sans friction",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// process</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">
            De l'idée au produit livré,{" "}
            <span className="gradient-text">sans friction</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Un processus pensé pour que vous n'ayez jamais à gérer un dev, un
            bug ou une deadline.
          </p>
        </div>
      </section>

      <section className="container-xl pt-14 pb-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.n} className="card card-hover p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-violet tracking-[0.2em]">
                STEP {s.n}
              </span>
              <span className="h-6 w-6 rounded-full bg-violet/10 border border-violet/30 flex items-center justify-center text-[11px] text-violet font-bold">
                {i + 1}
              </span>
            </div>
            <h3 className="mt-4 font-display font-bold text-[17px] text-fg">
              {s.title}
            </h3>
            <p className="mt-2 text-fg3 text-[13.5px] leading-relaxed">{s.text}</p>
          </div>
        ))}
      </section>

      <section className="container-xl py-10 space-y-4">
        {FLOW.map((f, i) => (
          <article key={i} className="card p-6 md:p-8 flex flex-col md:flex-row gap-6">
            <div className="md:w-64 shrink-0 rounded-byuS bg-gradient-to-br from-violet/20 to-transparent border border-violet/20 p-6 flex flex-col justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg3">
                {String(i + 1).padStart(2, "0")} / {String(FLOW.length).padStart(2, "0")}
              </div>
              <div className="text-2xl md:text-3xl font-display font-black gradient-text">
                {f.highlight}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[22px] md:text-[24px] font-display font-bold tracking-tight text-fg">
                {f.title}
              </h3>
              <p className="mt-3 text-fg2 text-[14.5px] leading-relaxed">
                {f.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="container-xl pb-20">
        <div className="card p-8 md:p-10 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
          <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-violet/20 blur-3xl" />
          <div className="relative">
            <p className="eyebrow">// matching algorithm</p>
            <h2 className="h2 mt-4 max-w-3xl">
              Le bon dev, trouvé mieux qu'un recruteur — en{" "}
              <span className="gradient-text">60 secondes</span>.
            </h2>
            <p className="mt-4 max-w-2xl text-fg2 text-[15px]">
              Notre score croise skills, missions livrées, note moyenne,
              charge, et taux d'acceptation. Seuls les meilleurs candidats
              reçoivent l'offre.
            </p>

            <div className="mt-7 rounded-byu bg-bg border border-border p-5 font-mono text-[13px] space-y-1.5">
              <div className="text-fg3">
                <span className="text-violet">$</span> byu match --module M-02 --kind api
              </div>
              <div className="text-teal">✓ skills match (stack: node, postgres)         +50</div>
              <div className="text-teal">✓ rating 4.9 × 6                              +29.4</div>
              <div className="text-teal">✓ stack compatible                              +20</div>
              <div className="text-amber">− current load 2 modules                       −20</div>
              <div className="text-amber">− 0 rejected 24h                                 −0</div>
              <div className="text-fg border-t border-border mt-2 pt-2">
                <span className="text-fg3">= score.final</span>{" "}
                <span className="text-lime font-bold">79.4</span>{" "}
                <span className="text-fg3">· match.ok</span>
              </div>
            </div>

            <div className="mt-6">
              <Link href="/nouveau-projet" className="btn-primary">
                Essayer le flow →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
