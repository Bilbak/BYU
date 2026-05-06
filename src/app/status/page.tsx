import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Status",
  description:
    "Statut en temps réel des services BYU : API, base de données, paiements, matching, messagerie et notifications.",
};

type ServiceStatus = "operational" | "degraded" | "outage";

type Service = {
  name: string;
  slug: string;
  status: ServiceStatus;
  latency: number;
  region: string;
};

const SERVICES: Service[] = [
  { name: "API BYU", slug: "api", status: "operational", latency: 87, region: "eu-west-3" },
  { name: "Supabase DB", slug: "db", status: "operational", latency: 42, region: "eu-west-1" },
  { name: "Stripe Payments", slug: "stripe", status: "operational", latency: 214, region: "global" },
  { name: "Matching Engine", slug: "matching", status: "operational", latency: 63, region: "eu-west-3" },
  { name: "Messaging", slug: "messaging", status: "operational", latency: 95, region: "eu-west-3" },
  { name: "Push Notifications", slug: "push", status: "operational", latency: 178, region: "global" },
];

const INCIDENTS = [
  {
    date: "18 mars 2026",
    duration: "41 min",
    service: "Stripe Payments",
    severity: "minor" as const,
    title: "Latence élevée sur les webhooks Stripe",
    summary:
      "Entre 14h02 et 14h43 CET, les webhooks de confirmation de paiement ont été retardés d'environ 2 à 3 minutes à cause d'une saturation du pool de workers. Correctif : scale horizontal automatique relevé à 12 instances.",
    resolved: true,
  },
  {
    date: "02 mars 2026",
    duration: "12 min",
    service: "Matching Engine",
    severity: "minor" as const,
    title: "Timeout sur 3 % des offres",
    summary:
      "Un déploiement du moteur de matching a temporairement augmenté la latence à 2 secondes sur une partie des requêtes. Rollback effectué à 09h22 CET. Aucun paiement impacté, 17 offres ré-émises automatiquement.",
    resolved: true,
  },
];

// Simule 90 jours d'uptime (pseudo-random mais stable)
function generateUptime() {
  const days: ("ok" | "slow" | "down")[] = [];
  const incidentDays = new Set([6, 24, 71]);
  const slowDays = new Set([12, 39, 57, 78]);
  for (let i = 0; i < 90; i++) {
    if (incidentDays.has(i)) days.push("down");
    else if (slowDays.has(i)) days.push("slow");
    else days.push("ok");
  }
  return days;
}

export default function StatusPage() {
  const uptime = generateUptime();
  const okCount = uptime.filter((d) => d === "ok").length;
  const uptimePct = ((okCount / uptime.length) * 100).toFixed(2);

  const allOperational = SERVICES.every((s) => s.status === "operational");

  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-teal/10 blur-3xl pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-14">
          <div className="breadcrumb">
            <Link href="/">Accueil</Link>
            <span className="sep">/</span>
            <span className="text-fg2">Entreprise</span>
            <span className="sep">/</span>
            <span className="text-fg">Status</span>
          </div>

          <p className="eyebrow mt-6">// status · live</p>

          <div className="mt-6 flex items-start gap-5">
            <span
              className={`mt-2 h-4 w-4 rounded-full ${
                allOperational ? "bg-teal" : "bg-amber"
              } animate-pulse-dot`}
              style={{
                boxShadow: allOperational
                  ? "0 0 24px rgba(0, 212, 170, 0.8)"
                  : "0 0 24px rgba(255, 180, 67, 0.8)",
              }}
            />
            <div>
              <h1 className="h1 text-balance">
                {allOperational ? (
                  <>
                    All systems{" "}
                    <span className="gradient-text">operational</span>.
                  </>
                ) : (
                  <>Some systems degraded.</>
                )}
              </h1>
              <p className="mt-4 max-w-2xl text-[16px] text-fg2">
                Surveillance continue de l'infrastructure BYU. Sondes exécutées
                toutes les 30 secondes depuis 6 régions.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
            <span className="chip-teal">
              <span className="live-dot" />
              live
            </span>
            <span className="chip">uptime 90j · {uptimePct}%</span>
            <span className="chip">6 services</span>
            <span className="chip">check · 30s</span>
            <span className="chip">
              last sync · {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} CET
            </span>
          </div>
        </div>
      </section>

      {/* Uptime 90 jours */}
      <section className="container-xl py-12">
        <div className="card p-6 md:p-8">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="mono-label">/ uptime · 90 jours</p>
              <h2 className="mt-3 text-[22px] font-display font-bold text-fg">
                Disponibilité globale{" "}
                <span className="text-teal font-mono text-[18px]">
                  {uptimePct}%
                </span>
              </h2>
            </div>
            <div className="flex items-center gap-4 font-mono text-[10.5px] text-fg3">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-teal" /> operational
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber" /> degraded
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose" /> outage
              </span>
            </div>
          </div>

          <div className="mt-6 flex gap-[3px] overflow-hidden">
            {uptime.map((d, i) => (
              <div
                key={i}
                title={`J-${90 - i} · ${d === "ok" ? "opérationnel" : d === "slow" ? "dégradé" : "incident"}`}
                className={`h-10 flex-1 rounded-[2px] ${
                  d === "ok"
                    ? "bg-teal/80 hover:bg-teal"
                    : d === "slow"
                      ? "bg-amber/80 hover:bg-amber"
                      : "bg-rose/80 hover:bg-rose"
                } transition-colors`}
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between font-mono text-[10.5px] text-fg4">
            <span>il y a 90 jours</span>
            <span>aujourd'hui</span>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container-xl py-6">
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-elev/60 flex items-center justify-between">
            <p className="mono-label">/ services · 6 monitored</p>
            <span className="font-mono text-[10.5px] text-fg4">latency ms · p50</span>
          </div>
          {SERVICES.map((s) => (
            <ServiceRow key={s.slug} service={s} />
          ))}
        </div>
      </section>

      {/* Incidents récents */}
      <section className="container-xl py-12">
        <div className="flex items-end justify-between gap-6 flex-wrap mb-6">
          <div>
            <p className="eyebrow">// incidents</p>
            <h2 className="h2 mt-3 max-w-2xl">
              Historique des <span className="gradient-text">incidents</span>.
            </h2>
          </div>
          <p className="font-mono text-[11px] text-fg4">
            $ byu incidents --since 30d · 2 résolus
          </p>
        </div>

        <div className="space-y-3">
          {INCIDENTS.map((inc, i) => (
            <article key={i} className="card p-6 md:p-7">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-teal">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                    résolu
                  </span>
                  <span className="chip">{inc.severity === "minor" ? "P2 · minor" : "P1 · major"}</span>
                  <span className="chip">{inc.service}</span>
                </div>
                <div className="font-mono text-[11px] text-fg4">
                  {inc.date} · {inc.duration}
                </div>
              </div>
              <h3 className="mt-4 font-display font-bold text-[18px] text-fg">
                {inc.title}
              </h3>
              <p className="mt-2 text-fg3 text-[13.5px] leading-relaxed">
                {inc.summary}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Scheduled maintenance */}
      <section className="container-xl py-6">
        <div className="flex items-end justify-between gap-6 flex-wrap mb-6">
          <div>
            <p className="eyebrow">// maintenance</p>
            <h2 className="h2 mt-3">Maintenance planifiée.</h2>
          </div>
        </div>

        <div className="card p-8 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-teal/10 border border-teal/30 flex items-center justify-center text-teal text-xl font-mono">
            ✓
          </div>
          <p className="mt-4 text-fg font-display font-bold text-[17px]">
            Aucune maintenance en cours
          </p>
          <p className="mt-1 text-fg3 text-[13.5px]">
            La prochaine fenêtre de maintenance sera annoncée ici au moins
            7 jours à l'avance.
          </p>
        </div>
      </section>

      {/* Subscribe */}
      <section className="container-xl py-16">
        <div className="card p-8 md:p-10 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />
          <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-violet/20 blur-3xl" />
          <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-end">
            <div>
              <p className="eyebrow">// notify me</p>
              <h3 className="mt-4 text-[24px] md:text-[28px] font-display font-bold text-fg">
                Subscribe to updates
              </h3>
              <p className="mt-2 text-fg3 text-[14px] max-w-xl">
                Recevez un email à chaque incident déclaré, dégradation
                constatée, ou maintenance planifiée. Aucune newsletter, aucun
                marketing.
              </p>
            </div>
            <form
              className="flex flex-col sm:flex-row gap-2 min-w-[280px]"
              action="#"
              aria-label="S'abonner aux notifications de statut"
            >
              <input
                type="email"
                required
                placeholder="you@company.com"
                className="input-dark font-mono text-[13px]"
                aria-label="Votre email"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Subscribe →
              </button>
            </form>
          </div>
          <p className="relative mt-6 font-mono text-[11px] text-fg4">
            $ only transactional · unsubscribe anytime · GDPR-ready
          </p>
        </div>
      </section>
    </>
  );
}

function ServiceRow({ service }: { service: Service }) {
  const statusMap: Record<
    ServiceStatus,
    { label: string; className: string; dot: string }
  > = {
    operational: {
      label: "operational",
      className: "text-teal border-teal/30 bg-teal/10",
      dot: "bg-teal",
    },
    degraded: {
      label: "degraded",
      className: "text-amber border-amber/30 bg-amber/10",
      dot: "bg-amber",
    },
    outage: {
      label: "outage",
      className: "text-rose border-rose/30 bg-rose/10",
      dot: "bg-rose",
    },
  };
  const s = statusMap[service.status];

  return (
    <div className="grid grid-cols-[1fr_auto] md:grid-cols-[1.4fr_1fr_120px_140px] items-center gap-3 px-6 py-4 border-b border-border last:border-b-0 hover:bg-elev/40 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
        <span className="font-display font-semibold text-fg text-[14.5px] truncate">
          {service.name}
        </span>
      </div>
      <div className="hidden md:block font-mono text-[11px] text-fg4">
        {service.region}
      </div>
      <div className="hidden md:block font-mono text-[12.5px] text-fg2 tabular-nums">
        {service.latency} <span className="text-fg4">ms</span>
      </div>
      <div className="md:text-right">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.15em] ${s.className}`}
        >
          {s.label}
        </span>
      </div>
    </div>
  );
}
