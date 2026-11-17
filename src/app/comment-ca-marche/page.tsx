import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import { MAX_REVISIONS, SERVICE_FEE_RATE } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description: "Configurez, payez en escrow, nos développeurs vérifiés livrent, vous validez. Le fonctionnement de BYU en détail.",
};

const CLIENT_STEPS = [
  { n: "01", t: "Vous configurez", d: "Choisissez vos prestations et options : le prix fixe et le délai s'affichent en direct. Projet atypique ? Décrivez-le, on vous chiffre sous 24 h." },
  { n: "02", t: "Vous payez en escrow", d: "Paiement par carte via Stripe. L'argent est bloqué sur un compte séquestre : personne n'est payé tant que vous n'avez pas validé." },
  { n: "03", t: "Des devs spécialisés s'en chargent", d: "Votre projet est découpé en modules (design, site, back-end…). Chacun est proposé aux développeurs vérifiés de la bonne spécialité, qui travaillent en parallèle." },
  { n: "04", t: "Vous suivez tout en direct", d: "Votre espace affiche l'avancement de chaque module. Vous êtes prévenu par email à chaque étape." },
  { n: "05", t: "Vous validez — ou demandez une révision", d: `Chaque livraison arrive avec un lien de test. Vous validez, ou demandez une correction (${MAX_REVISIONS} révisions incluses par module).` },
  { n: "06", t: "Le dev est payé, le code est à vous", d: "À votre validation, le développeur reçoit son paiement. Code source, design et droits vous sont cédés à 100 %." },
];

const DEV_STEPS = [
  { t: "Inscription & profil", d: "Spécialités, stack, portfolio. Notre équipe vérifie votre profil sous 48 h." },
  { t: "Missions ciblées", d: "Vous recevez uniquement les modules de vos spécialités, avec prix, délai et brief. Vous acceptez ou refusez." },
  { t: "Livraison", d: "Vous livrez un lien de test et une note. Le client valide ou demande une révision précise." },
  { t: "Paiement automatique", d: "À la validation, le montant du module est viré sur votre compte via Stripe Connect." },
];

export default function HowPage() {
  return (
    <PageShell eyebrow="comment ça marche" title="Simple pour vous," accent="exigeant pour nous."
      intro="BYU combine un catalogue à prix fixes, un réseau de développeurs vérifiés et un paiement séquestre. Voici le parcours, étape par étape.">
      <h2 className="font-display font-bold text-[24px] text-fg mb-6">Côté client</h2>
      <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CLIENT_STEPS.map((s) => (
          <li key={s.n} className="card p-6">
            <div className="font-mono text-[12px] text-violet">{s.n}</div>
            <h3 className="mt-2 font-display font-bold text-[18px] text-fg">{s.t}</h3>
            <p className="mt-2 text-[14px] text-fg-3 leading-relaxed">{s.d}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid lg:grid-cols-3 gap-4">
        {[
          { t: "🔒 Paiement séquestre", d: "Vos fonds sont bloqués chez Stripe et libérés module par module, uniquement à votre validation." },
          { t: "💶 Prix fixe", d: `Le prix affiché est celui que vous payez. Seuls des frais de service de ${Math.round(SERVICE_FEE_RATE * 100)} % s'ajoutent, affichés dès le départ.` },
          { t: "🛡️ Devs vérifiés", d: "Chaque développeur est validé manuellement par notre équipe (portfolio, compétences) avant de recevoir une mission." },
        ].map((g) => (
          <div key={g.t} className="card p-6 border-teal/20">
            <h3 className="font-display font-bold text-[17px] text-fg">{g.t}</h3>
            <p className="mt-2 text-[14px] text-fg-3">{g.d}</p>
          </div>
        ))}
      </div>

      <h2 id="developpeurs" className="font-display font-bold text-[24px] text-fg mt-20 mb-6 scroll-mt-24">Côté développeur</h2>
      <ol className="grid md:grid-cols-4 gap-4">
        {DEV_STEPS.map((s, i) => (
          <li key={s.t} className="card p-6">
            <div className="font-mono text-[12px] text-teal">0{i + 1}</div>
            <h3 className="mt-2 font-display font-bold text-[16px] text-fg">{s.t}</h3>
            <p className="mt-2 text-[13px] text-fg-3 leading-relaxed">{s.d}</p>
          </li>
        ))}
      </ol>
      <Link href="/inscription?role=dev" className="btn-outline mt-6 inline-flex">Rejoindre le réseau BYU →</Link>
    </PageShell>
  );
}
