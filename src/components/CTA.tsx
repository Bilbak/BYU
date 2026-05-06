import Link from "next/link";

export default function CTA() {
  return (
    <section className="container-xl pb-24">
      <div className="relative overflow-hidden rounded-byu border border-border bg-surface p-10 md:p-16">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-violet/25 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-teal/15 blur-3xl" />
        <div className="relative">
          <p className="eyebrow">// ready</p>
          <h2 className="mt-5 text-[32px] md:text-[56px] font-display font-bold tracking-tightest2 max-w-3xl leading-[1.05] text-balance">
            Une phrase en entrée.{" "}
            <span className="gradient-text">Un produit en sortie.</span>
          </h2>
          <p className="mt-5 text-fg2 max-w-xl text-[15px] leading-relaxed">
            Décrivez ce que vous voulez construire. On vous renvoie un devis
            décomposé, un délai ferme, et des devs prêts à coder — en moins de
            2 minutes.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/nouveau-projet" className="btn-primary text-[15px] px-6 py-3">
              Démarrer gratuitement →
            </Link>
            <Link href="/comment-ca-marche" className="btn-ghost text-[15px] px-6 py-3">
              Voir le process
            </Link>
          </div>
          <p className="mt-6 font-mono text-[11.5px] text-fg3">
            $ 0 upfront · escrow stripe · support &lt; 2h · 5% commission
          </p>
        </div>
      </div>
    </section>
  );
}
