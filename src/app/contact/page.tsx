import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Une question, un projet, un partenariat ? Écrivez à l'équipe BYU." };

export default function ContactPage() {
  return (
    <PageShell eyebrow="contact" title="Parlons de" accent="votre projet." cta={false}
      intro="Une question avant de commander, un projet hors norme, envie de rejoindre le réseau ? Écrivez-nous.">
      <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        <ContactForm />
        <aside className="space-y-3">
          {[
            { t: "Vous savez ce qu'il vous faut ?", d: "Le configurateur vous donne un prix fixe en 2 minutes.", href: "/commander", l: "Configurer →" },
            { t: "Projet atypique ?", d: "Décrivez-le : devis détaillé sous 24 h, sans engagement.", href: "/commander?service=custom", l: "Demander un devis →" },
            { t: "Une question fréquente ?", d: "Paiement, délais, révisions, propriété du code…", href: "/faq", l: "Voir la FAQ →" },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card card-hover p-5 block">
              <div className="font-display font-bold text-fg">{c.t}</div>
              <p className="text-[13px] text-fg-3 mt-1">{c.d}</p>
              <div className="font-mono text-[12px] text-violet mt-3">{c.l}</div>
            </Link>
          ))}
        </aside>
      </div>
    </PageShell>
  );
}
