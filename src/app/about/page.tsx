import type { Metadata } from "next";
import Link from "next/link";
import CTA from "@/components/CTA";
import { STATS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "BYU orchestre humains et IA pour livrer des projets digitaux en jours. Fondée à Paris, portée par une équipe obsédée par l'exécution.",
};

const TEAM = [
  {
    name: "Bilal Bakrim",
    role: "Cofondateur & CEO",
    bio: "Ex-produit, il a construit des marketplaces B2B pendant 6 ans avant de lancer BYU pour régler l'orchestration à la source.",
  },
  {
    name: "Camille Mercier",
    role: "Cofondatrice & CTO",
    bio: "Ingénieure staff, ex-Doctolib et Qonto. Elle a conçu le matching temps-réel et l'escrow multi-partie de BYU.",
  },
  {
    name: "Youssef Arbaoui",
    role: "VP Engineering",
    bio: "15 ans de backend distribué. Il construit le moteur d'orchestration qui découpe le brief en modules exécutables.",
  },
  {
    name: "Éléonore Vasseur",
    role: "Head of Design",
    bio: "Direction artistique et produit. Elle a dessiné l'UX BYU avec une obsession : zéro friction, zéro doute.",
  },
];

const TIMELINE = [
  {
    date: "Q2 2024",
    title: "L'intuition",
    text: "Les premiers prototypes de décomposition automatique d'un brief en modules exécutables. Tests privés sur 20 projets réels.",
  },
  {
    date: "Q4 2024",
    title: "Incorporation",
    text: "BYU SAS créée à Paris. Première levée d'amorçage, équipe fondatrice réunie, architecture technique posée.",
  },
  {
    date: "Q2 2025",
    title: "MVP & premiers devs",
    text: "Lancement du MVP en beta fermée. 40 développeurs onboardés. Stripe Connect, escrow multi-parties, matching v1 en production.",
  },
  {
    date: "Q1 2026",
    title: "Lancement public",
    text: "Ouverture grand public de la marketplace. Catalogue de 8 catégories, plus de 120 devs actifs, SLA de matching à 60 secondes.",
  },
  {
    date: "H2 2026",
    title: "Scale européen",
    text: "Expansion UK, Allemagne, Espagne. Objectif 1 000 devs, 5 000 projets livrés, intégration agents IA autonomes sur les modules simples.",
  },
];

const VALUES = [
  {
    title: "Transparence",
    text: "Prix affichés, commission unique, scores de matching visibles. Aucune boîte noire : vous voyez ce que l'IA calcule et pourquoi.",
    icon: "§",
  },
  {
    title: "Vitesse",
    text: "Brief à devis en 2 minutes. Matching en 60 secondes. Livraison en jours, pas en mois. La lenteur tue les bons projets.",
    icon: "›",
  },
  {
    title: "Humain",
    text: "L'IA orchestre, mais le code est écrit par des humains notés, rémunérés justement, et responsabilisés sur chaque mission.",
    icon: "∞",
  },
  {
    title: "Orchestration",
    text: "On ne vend pas du temps de dev. On vend un produit livré. La différence tient dans une couche d'orchestration que personne n'avait construite.",
    icon: "⌘",
  },
];

const INVESTORS = [
  { name: "Y Combinator", tag: "W26", note: "Batch hiver 2026" },
  { name: "Kima Ventures", tag: "Seed", note: "Lead tour d'amorçage" },
  { name: "Daphni", tag: "Seed", note: "Co-investisseur stratégique" },
  { name: "LocalGlobe", tag: "Pre-seed", note: "Premier ticket européen" },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="absolute -top-32 -right-20 h-96 w-96 rounded-full bg-violet/15 blur-3xl pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-14">
          <div className="breadcrumb">
            <Link href="/">Accueil</Link>
            <span className="sep">/</span>
            <span className="text-fg2">Entreprise</span>
            <span className="sep">/</span>
            <span className="text-fg">À propos</span>
          </div>
          <p className="eyebrow mt-6">// about · mission</p>
          <h1 className="h1 mt-4 max-w-5xl text-balance">
            Nous construisons la façon dont les projets digitaux{" "}
            <span className="gradient-text">se font</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] text-fg2 leading-relaxed">
            BYU est une société française qui orchestre humains et IA pour
            livrer des sites, apps et outils digitaux en quelques jours, prix
            fixe, sans supervision. Fondée à Paris en 2024.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
            <span className="chip">Paris · France</span>
            <span className="chip-glow">BYU SAS · 2024</span>
            <span className="chip-teal">
              <span className="live-dot" />
              marketplace active
            </span>
          </div>
        </div>
      </section>

      {/* Manifeste */}
      <section className="container-xl py-16 md:py-20">
        <div className="grid lg:grid-cols-[260px_1fr] gap-10">
          <div>
            <p className="eyebrow">// manifeste</p>
            <h2 className="mt-4 text-[28px] md:text-[34px] font-display font-bold tracking-tightest2 leading-[1.1] text-fg">
              Pourquoi BYU <br />
              <span className="gradient-text">existe</span>.
            </h2>
          </div>
          <div className="space-y-5 text-[15.5px] text-fg2 leading-[1.75]">
            <p>
              Depuis quinze ans, tout le monde s'accorde sur le diagnostic : un
              projet digital dérape presque toujours. Budget qui double, délai
              qui triple, qualité aléatoire. Les marketplaces existantes n'ont
              pas résolu ça — elles ont juste digitalisé l'annuaire. Chercher un
              freelance sur Malt, filtrer sur Fiverr, publier un appel d'offres
              sur Upwork : vous restez seul face à la complexité.
            </p>
            <p>
              Nous pensons que l'orchestration est la brique manquante. Pas le
              matching. Pas la recherche. L'orchestration : décomposer un brief
              en modules exécutables, assigner chaque module au bon dev en
              quelques secondes, sécuriser le paiement, suivre la livraison. Ce
              sont six métiers qu'une plateforme classique délègue au client.
              BYU les internalise dans un seul flow.
            </p>
            <p>
              L'IA ne remplace pas le développeur — elle remplace le chef de
              projet, le commercial, le recruteur et le comptable. Le code
              reste humain, noté, responsabilisé. C'est la seule combinaison
              qui passe à l'échelle sans sacrifier la qualité. Mieux que
              Fiverr, plus rapide que Malt, plus fiable qu'une agence.
            </p>
            <p>
              Notre slogan, c'est <span className="text-fg font-semibold">BY
              YOU</span>. Parce que le projet reste le vôtre, mais que vous
              n'avez plus à l'orchestrer. On s'en charge.
            </p>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="container-xl py-10">
        <div className="panel p-8 md:p-12">
          <p className="eyebrow">// timeline</p>
          <h2 className="h2 mt-4">
            De l'intuition au <span className="gradient-text">scale</span>.
          </h2>
          <div className="mt-10 relative">
            <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border md:left-[14px]" aria-hidden />
            <ul className="space-y-8">
              {TIMELINE.map((t) => (
                <li key={t.date} className="relative pl-10 md:pl-12">
                  <span className="absolute left-0 top-1.5 h-6 w-6 rounded-full bg-bg border border-violet/40 flex items-center justify-center">
                    <span className="h-2 w-2 rounded-full bg-violet shadow-[0_0_12px_rgba(124,92,255,0.8)]" />
                  </span>
                  <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-violet">
                    {t.date}
                  </div>
                  <div className="mt-2 text-[19px] md:text-[22px] font-display font-bold text-fg">
                    {t.title}
                  </div>
                  <p className="mt-2 text-fg3 text-[14.5px] max-w-2xl leading-relaxed">
                    {t.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Équipe fondatrice */}
      <section className="container-xl py-16">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow">// team</p>
            <h2 className="h2 mt-4 max-w-2xl">
              L'équipe <span className="gradient-text">fondatrice</span>.
            </h2>
          </div>
          <p className="text-fg3 text-[14px] max-w-md">
            Une équipe pluridisciplinaire, senior, avec une obsession commune :
            raccourcir le temps entre l'idée et le produit livré.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((m) => (
            <article key={m.name} className="card card-hover p-6">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet/40 to-teal/20 border border-violet/30 flex items-center justify-center text-2xl font-display font-black text-fg">
                {m.name[0]}
              </div>
              <div className="mt-5">
                <div className="font-display font-bold text-[17px] text-fg">
                  {m.name}
                </div>
                <div className="mt-1 font-mono text-[11px] text-violet uppercase tracking-[0.18em]">
                  {m.role}
                </div>
                <p className="mt-3 text-fg3 text-[13.5px] leading-relaxed">
                  {m.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Chiffres */}
      <section className="container-xl py-10">
        <div className="panel p-0 overflow-hidden">
          <div className="p-8 border-b border-border flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="eyebrow">// metrics</p>
              <h2 className="mt-3 text-[26px] md:text-[32px] font-display font-bold tracking-tightest2 text-fg">
                BYU en <span className="gradient-text">chiffres</span>.
              </h2>
            </div>
            <p className="font-mono text-[11px] text-fg4 uppercase tracking-[0.2em]">
              updated · live
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border">
            {[
              { value: "120+", label: "Développeurs vérifiés" },
              { value: "500+", label: "Projets livrés" },
              { value: "8", label: "Catégories de modules" },
              { value: "5%", label: "Commission unique" },
            ].map((s, i) => (
              <div key={s.label} className="p-8 relative group">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg4 mb-3">
                  {String(i + 1).padStart(2, "0")} · metric
                </div>
                <div className="text-4xl md:text-5xl font-display font-black tracking-tightest2 gradient-text">
                  {s.value}
                </div>
                <div className="mt-2 text-[13px] text-fg3">{s.label}</div>
                <div className="absolute inset-0 bg-violet/0 group-hover:bg-violet/[0.03] transition-colors pointer-events-none" />
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 font-mono text-[11px] text-fg4">
          $ comparatif · historique disponible sur /status · {STATS.length} KPIs publics
        </p>
      </section>

      {/* Investisseurs */}
      <section className="container-xl py-16">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow">// backers</p>
            <h2 className="h2 mt-4 max-w-2xl">
              Soutenus par ceux qui <span className="gradient-text">construisent</span>.
            </h2>
          </div>
          <p className="text-fg3 text-[14px] max-w-md">
            Des fonds early-stage européens et américains qui ont financé les
            plateformes que vous utilisez tous les jours.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INVESTORS.map((v, i) => (
            <div
              key={v.name}
              className="card p-6 flex flex-col justify-between min-h-[168px] relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-violet/10 blur-2xl pointer-events-none" />
              <div className="relative flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg4">
                  {String(i + 1).padStart(2, "0")} · backer
                </span>
                <span className="chip-glow">{v.tag}</span>
              </div>
              <div className="relative">
                <div className="text-[20px] font-display font-bold tracking-tight text-fg">
                  {v.name}
                </div>
                <div className="mt-1.5 text-fg3 text-[12.5px]">{v.note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Valeurs */}
      <section className="container-xl py-16">
        <p className="eyebrow">// values</p>
        <h2 className="h2 mt-4 max-w-3xl">
          Quatre principes <span className="gradient-text">non négociables</span>.
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <article key={v.title} className="card card-hover p-6">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-byuS bg-violet/10 border border-violet/30 flex items-center justify-center font-mono text-violet text-[18px]">
                  {v.icon}
                </div>
                <span className="font-mono text-[10px] text-fg4 tracking-[0.22em]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 font-display font-bold text-[18px] text-fg">
                {v.title}
              </h3>
              <p className="mt-2 text-fg3 text-[13.5px] leading-relaxed">
                {v.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* On recrute */}
      <section className="container-xl py-10">
        <div className="card p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />
          <div className="absolute -top-16 -right-16 h-72 w-72 rounded-full bg-teal/15 blur-3xl" />
          <div className="relative grid md:grid-cols-[1fr_auto] gap-8 items-center">
            <div>
              <p className="eyebrow">// careers</p>
              <h2 className="mt-4 text-[26px] md:text-[36px] font-display font-bold tracking-tightest2 text-fg max-w-xl leading-[1.1]">
                On recrute.{" "}
                <span className="gradient-text">Rejoignez l'équipe.</span>
              </h2>
              <p className="mt-4 text-fg2 text-[14.5px] max-w-xl leading-relaxed">
                Ingénieurs backend, frontend, ML, opérations. Remote-friendly
                avec deux jours par semaine à Paris. Équity significative,
                stack moderne, impact direct.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px]">
                <span className="chip">Remote · Paris</span>
                <span className="chip">Full-time</span>
                <span className="chip">CDI · Équity</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <a href="mailto:jobs@byu.dev" className="btn-primary">
                jobs@byu.dev →
              </a>
              <Link href="/contact" className="btn-ghost">
                Autre demande
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
