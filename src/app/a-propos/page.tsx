import type { Metadata } from "next";
import PageShell from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "À propos", description: "BYU — BY YOU. Rendre la création digitale aussi simple qu'une commande en ligne." };

const VALUES = [
  { t: "Prix clairs", d: "Un prix fixe affiché avant de payer. Pas de devis interminables, pas de dépassement." },
  { t: "Confiance par conception", d: "Paiement séquestre, devs vérifiés, révisions incluses : le risque n'est jamais de votre côté." },
  { t: "Des freelances bien traités", d: "Missions ciblées, brief clair, paiement automatique à la validation. Les meilleurs restent quand ils sont respectés." },
  { t: "Vous gardez tout", d: "Code source, design, droits : tout vous appartient à la livraison." },
];

export default function AboutPage() {
  return (
    <PageShell eyebrow="à propos" title="BY YOU." accent="Par vous, pour vous."
      intro="BYU est né d'un constat simple : faire créer un site ou une app reste trop compliqué. Trouver le bon freelance, comparer les devis, suivre l'avancement, payer sans garantie… Nous avons voulu que ce soit aussi simple qu'une commande en ligne.">
      <div className="grid md:grid-cols-2 gap-4">
        {VALUES.map((v) => (
          <div key={v.t} className="card p-7">
            <h2 className="font-display font-bold text-[20px] text-fg">{v.t}</h2>
            <p className="mt-2 text-[15px] text-fg-3 leading-relaxed">{v.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-14 max-w-3xl space-y-5 text-[16px] text-fg-2 leading-relaxed">
        <h2 className="font-display font-bold text-[26px] text-fg">Notre modèle</h2>
        <p>Vous configurez votre projet, nous le découpons en modules et chacun est confié à un développeur spécialisé du réseau. Les modules avancent en parallèle : c'est ce qui rend nos délais possibles.</p>
        <p>Notre rémunération est transparente : des frais de service de 5 % ajoutés au prix des prestations, et rien d'autre.</p>
      </div>
    </PageShell>
  );
}
