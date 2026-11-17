import type { Metadata } from "next";
import PageShell from "@/components/layout/PageShell";
import { MAX_REVISIONS, SERVICE_FEE_RATE } from "@/lib/catalog";

export const metadata: Metadata = { title: "Mentions légales, CGU & confidentialité", robots: { index: true } };

/**
 * ⚠️ MODÈLE — les champs [à compléter] doivent être renseignés et l'ensemble
 * relu par un juriste avant la mise en production.
 */
const TODO = ({ children }: { children: React.ReactNode }) => (
  <mark className="bg-amber/15 text-amber rounded px-1">[à compléter : {children}]</mark>
);

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 card p-8 space-y-4 text-[15px] text-fg-2 leading-relaxed">
      <h2 className="font-display font-black text-[26px] text-fg tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h3 className="font-display font-bold text-[17px] text-fg pt-2">{children}</h3>;

export default function LegalPage() {
  return (
    <PageShell eyebrow="légal" title="Informations" accent="légales." cta={false} narrow>
      <nav className="flex flex-wrap gap-2 mb-8" aria-label="Sections">
        <a href="#mentions" className="chip text-[12px]">Mentions légales</a>
        <a href="#cgu" className="chip text-[12px]">CGU / CGV</a>
        <a href="#confidentialite" className="chip text-[12px]">Confidentialité</a>
      </nav>

      <div className="space-y-6">
        <Section id="mentions" title="Mentions légales">
          <p><strong className="text-fg">Éditeur :</strong> <TODO>raison sociale, forme juridique, capital</TODO>, siège : <TODO>adresse</TODO>, RCS / SIRET : <TODO>numéro</TODO>, TVA : <TODO>numéro</TODO>.</p>
          <p><strong className="text-fg">Directeur de la publication :</strong> <TODO>nom</TODO>. Contact : <TODO>email</TODO>.</p>
          <p><strong className="text-fg">Hébergement :</strong> <TODO>hébergeur du site, adresse</TODO>. Base de données : Supabase Inc. Paiements : Stripe Payments Europe Ltd.</p>
        </Section>

        <Section id="cgu" title="Conditions générales d'utilisation et de vente">
          <H>1. Objet</H>
          <p>BYU est une plateforme de mise en relation entre des clients souhaitant faire réaliser des prestations numériques et des prestataires indépendants (« Développeurs ») sélectionnés par BYU.</p>
          <H>2. Commande et prix</H>
          <p>Le client compose sa commande via le configurateur ou obtient un devis sur mesure. Le prix affiché est ferme. Des frais de service de {Math.round(SERVICE_FEE_RATE * 100)} % s'ajoutent et sont indiqués avant paiement.</p>
          <H>3. Paiement séquestre</H>
          <p>Le paiement est encaissé via Stripe et conservé jusqu'à la validation de chaque module par le client. À la validation, la part correspondante est reversée au Développeur.</p>
          <H>4. Livraison, révisions et validation</H>
          <p>Chaque module livré peut faire l'objet de {MAX_REVISIONS} demandes de révision. Au-delà, BYU intervient en médiation. <TODO>délai de validation tacite éventuel</TODO>.</p>
          <H>5. Propriété intellectuelle</H>
          <p>À la validation et au paiement complet, l'ensemble des droits patrimoniaux sur les livrables est cédé au client. <TODO>étendue, durée et territoire de la cession</TODO>.</p>
          <H>6. Annulation et remboursement</H>
          <p>Une commande non payée peut être annulée à tout moment. Après paiement, les modules non démarrés sont remboursés. <TODO>conditions détaillées et droit de rétractation pour les consommateurs</TODO>.</p>
          <H>7. Responsabilité</H>
          <p><TODO>limites de responsabilité de la plateforme et des Développeurs</TODO>.</p>
          <H>8. Droit applicable</H>
          <p>Les présentes conditions sont soumises au droit français. <TODO>juridiction compétente et médiateur de la consommation</TODO>.</p>
        </Section>

        <Section id="confidentialite" title="Politique de confidentialité">
          <p><strong className="text-fg">Responsable du traitement :</strong> <TODO>entité éditrice</TODO>.</p>
          <H>Données collectées</H>
          <p>Compte (nom, email, rôle), contenu des commandes et briefs, échanges liés aux projets, données de paiement (traitées par Stripe, BYU ne stocke pas les numéros de carte), messages de contact.</p>
          <H>Finalités et bases légales</H>
          <p>Exécution du contrat (gestion des commandes, paiements, versements), obligations légales (comptabilité), intérêt légitime (sécurité, prévention de la fraude).</p>
          <H>Destinataires</H>
          <p>Les Développeurs affectés à un projet accèdent au brief et aux modules qui les concernent. Sous-traitants : Supabase (hébergement des données), Stripe (paiements), Resend (emails transactionnels).</p>
          <H>Durées de conservation</H>
          <p><TODO>durées par catégorie de données</TODO>.</p>
          <H>Vos droits</H>
          <p>Accès, rectification, effacement, opposition, limitation et portabilité : écrivez à <TODO>email DPO / contact</TODO>. Vous pouvez saisir la CNIL (cnil.fr).</p>
          <H>Cookies</H>
          <p>Le site utilise uniquement des cookies nécessaires à l'authentification. <TODO>à mettre à jour si un outil de mesure d'audience est ajouté</TODO>.</p>
        </Section>
      </div>
    </PageShell>
  );
}
