import Link from "next/link";

/** Gabarit des pages vitrines : en-tête cohérent + bandeau CTA final optionnel. */
export default function PageShell({
  eyebrow, title, accent, intro, children, cta = true, narrow = false,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  children: React.ReactNode;
  cta?: boolean;
  narrow?: boolean;
}) {
  return (
    <section className="min-h-screen pt-28 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-0 right-0 h-[500px] w-[700px] rounded-full bg-violet/8 blur-[140px] pointer-events-none" />
      <div className={`container-xl relative ${narrow ? "max-w-3xl" : ""}`}>
        <header className="mb-14 max-w-3xl">
          <p className="eyebrow mb-4">// {eyebrow}</p>
          <h1 className="font-display font-black text-[clamp(38px,6vw,72px)] text-fg tracking-[-0.03em] leading-[0.95]">
            {title} {accent && <span className="gradient-text">{accent}</span>}
          </h1>
          {intro && <p className="mt-5 text-[17px] text-fg-3 leading-relaxed">{intro}</p>}
        </header>
        {children}
        {cta && (
          <div className="mt-20 card p-10 text-center relative overflow-hidden">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-48 w-[500px] rounded-full bg-violet/15 blur-3xl pointer-events-none" />
            <div className="relative">
              <h2 className="font-display font-black text-[clamp(26px,3.5vw,40px)] text-fg tracking-[-0.02em]">Prêt à lancer votre projet ?</h2>
              <p className="mt-3 text-fg-3">Prix fixe affiché en 2 minutes. Paiement sécurisé, libéré à la validation.</p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/commander" className="btn-primary px-8 py-3.5">Configurer mon projet →</Link>
                <Link href="/commander?service=custom" className="btn-outline px-8 py-3.5">Demander un devis sur mesure</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
