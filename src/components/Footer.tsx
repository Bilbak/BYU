import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" aria-hidden />
      <div className="relative">
        <div className="container-xl py-14 grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-5 text-fg3 max-w-sm text-[14px] leading-relaxed">
              BYU orchestre l'exécution de votre projet digital grâce à l'IA et
              à un réseau de développeurs notés.{" "}
              <span className="text-fg font-semibold">BY YOU.</span>
            </p>
            <div className="mt-6 flex items-center gap-2 text-[11px] font-mono text-fg3">
              <span className="live-dot" aria-hidden />
              Marketplace active · système opérationnel
            </div>
          </div>

          <Col
            title="Produit"
            links={[
              ["/services", "Services"],
              ["/tarifs", "Tarifs"],
              ["/comment-ca-marche", "Process"],
              ["/developpeurs", "Développeurs"],
              ["/faq", "FAQ"],
            ]}
          />
          <Col
            title="Entreprise"
            links={[
              ["/about", "À propos"],
              ["/contact", "Contact"],
              ["/status", "Status"],
              ["/legal#mentions", "Mentions légales"],
            ]}
          />
          <Col
            title="Compte & légal"
            links={[
              ["/connexion", "Connexion"],
              ["/inscription", "Inscription"],
              ["/legal#cgu", "CGU"],
              ["/legal#confidentialite", "Confidentialité"],
            ]}
          />
        </div>

        <div className="border-t border-border">
          <div className="container-xl py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 font-mono text-[11px] text-fg3">
            <p>© {new Date().getFullYear()} BYU SAS · Paris, France</p>
            <p className="flex items-center gap-4">
              <Link href="/status" className="inline-flex items-center gap-1.5 hover:text-fg">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
                Tous systèmes opérationnels
              </Link>
              <span className="text-fg4">v1.0.0</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Col({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="mono-label mb-4">{title}</h4>
      <ul className="space-y-2.5 text-[13.5px] text-fg2">
        {links.map(([href, label]) => (
          <li key={label}>
            <Link href={href} className="hover:text-fg transition-colors">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
