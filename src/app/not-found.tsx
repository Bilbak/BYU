import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-xl py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" aria-hidden />
      <div className="relative max-w-2xl">
        <div className="font-mono text-[11px] tracking-[0.22em] text-rose uppercase">
          $ http/404 · page_not_found
        </div>
        <h1 className="h1 mt-5">
          Cette page n'<span className="gradient-text">existe pas</span>.
        </h1>
        <p className="mt-5 text-[17px] text-fg2 max-w-xl">
          Le lien est peut-être cassé, ou la page a été déplacée. Vous pouvez
          repartir de l'accueil ou consulter nos services.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            Retour à l'accueil →
          </Link>
          <Link href="/services" className="btn-ghost">
            Voir les services
          </Link>
          <Link href="/contact" className="btn-ghost">
            Nous contacter
          </Link>
        </div>

        <div className="mt-14 card p-5 font-mono text-[12.5px] max-w-lg">
          <div className="text-fg3">$ byu routes --suggest</div>
          <ul className="mt-3 space-y-1.5">
            <li><Link href="/services" className="text-violet hover:underline">/services</Link> <span className="text-fg4">— catalogue</span></li>
            <li><Link href="/tarifs" className="text-violet hover:underline">/tarifs</Link> <span className="text-fg4">— prix transparents</span></li>
            <li><Link href="/developpeurs" className="text-violet hover:underline">/developpeurs</Link> <span className="text-fg4">— le réseau</span></li>
            <li><Link href="/faq" className="text-violet hover:underline">/faq</Link> <span className="text-fg4">— questions fréquentes</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
