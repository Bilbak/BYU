import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 grid-bg opacity-50 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,black,transparent)] pointer-events-none" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[560px] w-[1000px] rounded-full bg-violet/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-20 right-0 h-[400px] w-[400px] rounded-full bg-teal/10 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-24 pb-16 md:pb-20">
        <div className="flex items-center gap-2 mb-7">
          <span className="chip-glow">
            <span className="live-dot" />
            v1.0 · 127 devs online
          </span>
          <span className="hidden sm:inline-flex chip">
            <span className="text-teal">✓</span> YC-backed · Paris
          </span>
        </div>

        <h1 className="h1 max-w-5xl text-balance">
          Votre projet digital,{" "}
          <span className="gradient-text">orchestré par l'IA</span>
          <br />
          livré par des humains.
        </h1>

        <p className="mt-6 max-w-2xl text-[18px] text-fg2 leading-relaxed">
          BYU décompose votre brief en modules. Chaque module est envoyé au
          meilleur développeur disponible en{" "}
          <span className="font-mono text-teal">60s</span>. Comme Uber Eats,
          pour le code.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href="/nouveau-projet" className="btn-primary text-[15px] px-6 py-3">
            Lancer un projet →
          </Link>
          <Link href="/comment-ca-marche" className="btn-ghost text-[15px] px-6 py-3">
            Voir le process
          </Link>
          <div className="hidden md:flex items-center gap-1.5 text-fg3 font-mono text-[12px] ml-2">
            <span className="kbd">⌘</span>
            <span className="kbd">K</span>
            <span>pour un devis rapide</span>
          </div>
        </div>

        <div className="mt-16">
          <TerminalMock />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] text-fg3 font-mono">
          <span className="inline-flex items-center gap-2">
            <CheckIcon /> Devis gratuit · 2 min
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckIcon /> Escrow Stripe
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckIcon /> Révisions incluses
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckIcon /> Commission 5% unique
          </span>
        </div>
      </div>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <circle cx="6" cy="6" r="6" fill="#00D4AA" opacity=".2" />
      <path
        d="M3.5 6.2 5.2 7.9 8.5 4.6"
        stroke="#00D4AA"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TerminalMock() {
  return (
    <div className="panel overflow-hidden shadow-softDark">
      {/* Title bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-elev/80">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-teal/70" />
        </div>
        <span className="font-mono text-[11px] text-fg3 flex-1 text-center">
          byu://orchestrator/decompose · session #A7F2
        </span>
        <span className="chip text-teal border-teal/30 bg-teal/10">LIVE</span>
      </div>

      {/* Content grid */}
      <div className="grid md:grid-cols-[1.2fr_1fr] divide-y md:divide-y-0 md:divide-x divide-border">
        {/* Left: brief */}
        <div className="p-5 md:p-6 font-mono text-[13px] leading-relaxed">
          <div className="flex items-center gap-2 text-fg3">
            <span className="text-violet">user@byu</span>
            <span className="text-fg4">$</span>
            <span>describe --project</span>
          </div>
          <div className="mt-3 text-fg">
            <span className="text-fg3">&gt; </span>
            « Je veux un site + une identité visuelle pour mon studio de yoga à
            Lyon. Look zen, premium, avec un espace réservation.
            <span className="inline-block w-2 h-4 bg-violet align-middle ml-0.5 animate-blink" />
            »
          </div>
          <div className="mt-4 flex items-center gap-2 text-fg3">
            <span className="text-teal">ai@byu</span>
            <span className="text-fg4">→</span>
            <span>decomposing…</span>
            <span className="ml-auto text-teal">ok · 1.2s</span>
          </div>
          <div className="mt-4 space-y-1.5">
            <LogLine ok text="detected.kinds  = [site, brand, api]" />
            <LogLine ok text="modules.generated = 4" />
            <LogLine ok text="eta.max          = 6 days" />
            <LogLine ok text="budget.range     = 2 180 — 2 480 €" />
            <LogLine ok text="matching.pool    = 23 eligible devs" />
          </div>
        </div>

        {/* Right: module list */}
        <div className="p-5 md:p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="mono-label">Modules générés</span>
            <span className="chip text-teal border-teal/30 bg-teal/10">4 / 4</span>
          </div>
          <ul className="space-y-2">
            <ModuleRow code="M-01" kind="brand" title="Identité visuelle" price="690 €" days="3j" color="#FFB443" />
            <ModuleRow code="M-02" kind="site" title="Site 5 pages + CMS" price="1 290 €" days="5j" color="#7C5CFF" />
            <ModuleRow code="M-03" kind="site" title="Module réservation" price="390 €" days="2j" color="#5BB8FF" />
            <ModuleRow code="M-04" kind="api" title="Webhook Stripe" price="190 €" days="1j" color="#00D4AA" />
          </ul>
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-sm font-mono">
            <span className="text-fg3">TOTAL</span>
            <span className="text-lime font-bold">2 560 €</span>
          </div>
        </div>
      </div>

      {/* Footer action */}
      <div className="border-t border-border px-4 py-3 bg-elev/60 flex items-center justify-between text-[12px] font-mono">
        <div className="flex items-center gap-3 text-fg3">
          <span className="live-dot" />
          <span>dispatching modules to 23 devs…</span>
        </div>
        <div className="flex items-center gap-2 text-fg3">
          <span className="kbd">↵</span>
          <span>valider & payer</span>
        </div>
      </div>
    </div>
  );
}

function LogLine({ ok, text }: { ok?: boolean; text: string }) {
  return (
    <div className="flex items-start gap-2 text-[12.5px]">
      <span className={ok ? "text-teal" : "text-amber"}>{ok ? "✓" : "›"}</span>
      <span className="text-fg2">{text}</span>
    </div>
  );
}

function ModuleRow({
  code,
  kind,
  title,
  price,
  days,
  color,
}: {
  code: string;
  kind: string;
  title: string;
  price: string;
  days: string;
  color: string;
}) {
  return (
    <li className="flex items-center gap-3 p-2.5 rounded-byuS bg-bg/50 border border-border hover:border-borderStrong transition-colors">
      <span
        className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded"
        style={{ background: `${color}22`, color }}
      >
        {code}
      </span>
      <span className="font-mono text-[10px] text-fg4 uppercase">{kind}</span>
      <span className="flex-1 text-[13px] text-fg truncate">{title}</span>
      <span className="font-mono text-[12px] text-fg3">{days}</span>
      <span className="font-mono text-[12.5px] text-fg font-semibold">{price}</span>
    </li>
  );
}
