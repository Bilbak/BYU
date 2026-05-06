import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mentions légales & CGU",
  description:
    "Mentions légales, conditions générales d'utilisation et politique de confidentialité (RGPD) de BYU SAS.",
  robots: { index: true, follow: true },
};

const TOC = [
  {
    id: "mentions",
    label: "Mentions légales",
    sub: [
      { id: "mentions-identite", label: "Identité de l'éditeur" },
      { id: "mentions-hebergeur", label: "Hébergement" },
      { id: "mentions-publication", label: "Directeur de la publication" },
      { id: "mentions-contact", label: "Contact" },
    ],
  },
  {
    id: "cgu",
    label: "Conditions Générales d'Utilisation",
    sub: [
      { id: "cgu-1", label: "§1 · Objet" },
      { id: "cgu-2", label: "§2 · Inscription" },
      { id: "cgu-3", label: "§3 · Service" },
      { id: "cgu-4", label: "§4 · Prix & paiement" },
      { id: "cgu-5", label: "§5 · Propriété intellectuelle" },
      { id: "cgu-6", label: "§6 · Responsabilité" },
      { id: "cgu-7", label: "§7 · Données" },
      { id: "cgu-8", label: "§8 · Résiliation" },
      { id: "cgu-9", label: "§9 · Litiges" },
      { id: "cgu-10", label: "§10 · Loi applicable" },
      { id: "cgu-11", label: "§11 · Modifications" },
      { id: "cgu-12", label: "§12 · Contact" },
    ],
  },
  {
    id: "confidentialite",
    label: "Politique de confidentialité",
    sub: [
      { id: "conf-donnees", label: "Données collectées" },
      { id: "conf-finalites", label: "Finalités" },
      { id: "conf-base", label: "Base légale" },
      { id: "conf-destinataires", label: "Destinataires" },
      { id: "conf-duree", label: "Durée de conservation" },
      { id: "conf-droits", label: "Vos droits" },
      { id: "conf-cookies", label: "Cookies" },
      { id: "conf-dpo", label: "DPO & CNIL" },
    ],
  },
];

export default function LegalPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <div className="breadcrumb">
            <Link href="/">Accueil</Link>
            <span className="sep">/</span>
            <span className="text-fg2">Légal</span>
            <span className="sep">/</span>
            <span className="text-fg">Mentions & CGU</span>
          </div>
          <p className="eyebrow mt-6">// legal · compliance</p>
          <h1 className="h1 mt-4 max-w-4xl text-balance">
            Mentions légales, CGU &{" "}
            <span className="gradient-text">confidentialité</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] text-fg2">
            Document unique, à jour, conforme au droit français et au RGPD.
            Dernière mise à jour :{" "}
            <span className="text-fg font-mono text-[13px]">01 avril 2026</span>.
          </p>
        </div>
      </section>

      <section className="container-xl py-12">
        <div className="grid lg:grid-cols-[260px_1fr] gap-10">
          {/* Mobile TOC - accordion */}
          <details className="lg:hidden card p-5 group">
            <summary className="font-display font-bold text-[15px] text-fg cursor-pointer flex items-center justify-between">
              Sommaire
              <span className="font-mono text-fg3 group-open:rotate-45 transition-transform text-[18px]">
                +
              </span>
            </summary>
            <nav className="mt-5 space-y-4">
              {TOC.map((section) => (
                <div key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet"
                  >
                    {section.label}
                  </a>
                  <ul className="mt-2 space-y-1 pl-3 border-l border-border">
                    {section.sub.map((s) => (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          className="text-[12.5px] text-fg3 hover:text-fg"
                        >
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </details>

          {/* Desktop sticky TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <p className="mono-label mb-4">/ sommaire</p>
              <nav className="space-y-5">
                {TOC.map((section) => (
                  <div key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet hover:text-fg"
                    >
                      {section.label}
                    </a>
                    <ul className="mt-2 space-y-1.5 pl-3 border-l border-border">
                      {section.sub.map((s) => (
                        <li key={s.id}>
                          <a
                            href={`#${s.id}`}
                            className="text-[12.5px] text-fg3 hover:text-fg transition-colors block py-0.5"
                          >
                            {s.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="min-w-0 space-y-12">
            {/* Mentions légales */}
            <article
              id="mentions"
              className="card p-6 md:p-10 scroll-mt-20 space-y-6"
            >
              <header className="border-b border-border pb-5">
                <p className="font-mono text-[11px] text-violet tracking-[0.22em] uppercase">
                  section 01
                </p>
                <h2 className="mt-3 text-[28px] md:text-[34px] font-display font-bold tracking-tightest2 text-fg">
                  Mentions légales
                </h2>
                <p className="mt-2 text-fg3 text-[13.5px]">
                  Informations éditeur prévues par l'article 6 de la loi LCEN
                  n° 2004-575 du 21 juin 2004.
                </p>
              </header>

              <div id="mentions-identite" className="scroll-mt-20">
                <p className="font-mono text-[11px] text-fg4 tracking-[0.2em] uppercase">
                  § identité de l'éditeur
                </p>
                <h3 className="mt-2 font-display font-bold text-[18px] text-fg">
                  L'éditeur du site
                </h3>
                <dl className="mt-4 grid sm:grid-cols-[180px_1fr] gap-x-6 gap-y-2 text-[14px] text-fg2">
                  <dt className="text-fg3 font-mono text-[12px]">Raison sociale</dt>
                  <dd>BYU SAS</dd>
                  <dt className="text-fg3 font-mono text-[12px]">Forme juridique</dt>
                  <dd>Société par actions simplifiée</dd>
                  <dt className="text-fg3 font-mono text-[12px]">Capital social</dt>
                  <dd>10 000 €</dd>
                  <dt className="text-fg3 font-mono text-[12px]">SIRET</dt>
                  <dd className="font-mono">912 345 678 00012</dd>
                  <dt className="text-fg3 font-mono text-[12px]">RCS</dt>
                  <dd>Paris B 912 345 678</dd>
                  <dt className="text-fg3 font-mono text-[12px]">TVA intra.</dt>
                  <dd className="font-mono">FR 12 912345678</dd>
                  <dt className="text-fg3 font-mono text-[12px]">Siège social</dt>
                  <dd>15 rue de la Paix, 75002 Paris, France</dd>
                  <dt className="text-fg3 font-mono text-[12px]">Courriel</dt>
                  <dd>
                    <a href="mailto:contact@byu.dev" className="text-violet hover:underline">
                      contact@byu.dev
                    </a>
                  </dd>
                </dl>
              </div>

              <div id="mentions-hebergeur" className="scroll-mt-20 border-t border-border pt-6">
                <p className="font-mono text-[11px] text-fg4 tracking-[0.2em] uppercase">
                  § hébergement
                </p>
                <h3 className="mt-2 font-display font-bold text-[18px] text-fg">
                  Hébergeurs
                </h3>
                <div className="mt-4 grid sm:grid-cols-2 gap-4">
                  <div className="rounded-byuS bg-bg border border-border p-4">
                    <div className="font-mono text-[11px] text-violet uppercase tracking-[0.2em]">
                      Front & edge
                    </div>
                    <div className="mt-2 font-display font-bold text-fg text-[15px]">
                      Vercel Inc.
                    </div>
                    <p className="mt-1 text-fg3 text-[13px]">
                      440 N Barranca Ave #4133, Covina, CA 91723, USA
                    </p>
                  </div>
                  <div className="rounded-byuS bg-bg border border-border p-4">
                    <div className="font-mono text-[11px] text-teal uppercase tracking-[0.2em]">
                      Data & auth
                    </div>
                    <div className="mt-2 font-display font-bold text-fg text-[15px]">
                      Supabase Inc.
                    </div>
                    <p className="mt-1 text-fg3 text-[13px]">
                      970 Toa Payoh North, #07-04, Singapore 318992
                    </p>
                  </div>
                </div>
              </div>

              <div id="mentions-publication" className="scroll-mt-20 border-t border-border pt-6">
                <p className="font-mono text-[11px] text-fg4 tracking-[0.2em] uppercase">
                  § publication
                </p>
                <h3 className="mt-2 font-display font-bold text-[18px] text-fg">
                  Directeur de la publication
                </h3>
                <p className="mt-3 text-[14px] text-fg2 leading-relaxed">
                  Monsieur <span className="text-fg font-semibold">Bilal Bakrim</span>,
                  en qualité de Président de BYU SAS, assure la direction de la
                  publication du présent site.
                </p>
              </div>

              <div id="mentions-contact" className="scroll-mt-20 border-t border-border pt-6">
                <p className="font-mono text-[11px] text-fg4 tracking-[0.2em] uppercase">
                  § contact
                </p>
                <h3 className="mt-2 font-display font-bold text-[18px] text-fg">
                  Nous joindre
                </h3>
                <p className="mt-3 text-[14px] text-fg2 leading-relaxed">
                  Pour toute question relative aux mentions légales ou à
                  l'éditeur :{" "}
                  <a href="mailto:legal@byu.dev" className="text-violet hover:underline">
                    legal@byu.dev
                  </a>
                  . Réponse sous 48 heures ouvrées.
                </p>
              </div>
            </article>

            {/* CGU */}
            <article
              id="cgu"
              className="card p-6 md:p-10 scroll-mt-20 space-y-6"
            >
              <header className="border-b border-border pb-5">
                <p className="font-mono text-[11px] text-violet tracking-[0.22em] uppercase">
                  section 02
                </p>
                <h2 className="mt-3 text-[28px] md:text-[34px] font-display font-bold tracking-tightest2 text-fg">
                  Conditions Générales d'Utilisation
                </h2>
                <p className="mt-2 text-fg3 text-[13.5px]">
                  Les présentes CGU régissent l'utilisation de la plateforme
                  BYU, accessible à l'adresse byu.dev, par les Clients et les
                  Développeurs (ci-après les « Utilisateurs »).
                </p>
              </header>

              <Article id="cgu-1" num="§1" title="Objet">
                <p>
                  BYU est une plateforme en ligne qui met en relation des
                  Clients porteurs de projets digitaux avec des Développeurs
                  freelances qualifiés, via un moteur d'orchestration
                  automatique. BYU agit en qualité de prestataire technique et
                  de séquestre au titre du paiement.
                </p>
              </Article>

              <Article id="cgu-2" num="§2" title="Inscription">
                <p>
                  L'inscription est gratuite et nécessite la fourniture
                  d'informations exactes (identité, adresse email, numéro
                  professionnel le cas échéant). L'Utilisateur déclare avoir la
                  capacité juridique pour contracter. L'accès peut être
                  suspendu en cas de fausse déclaration.
                </p>
              </Article>

              <Article id="cgu-3" num="§3" title="Description du service">
                <p>
                  BYU décompose un brief en modules exécutables, calcule un
                  devis, propose les modules aux Développeurs qualifiés, et
                  séquestre les fonds jusqu'à la validation de chaque module.
                  La plateforme n'intervient pas dans la prestation elle-même,
                  qui relève d'une relation contractuelle directe entre le
                  Client et le Développeur, encadrée par les présentes.
                </p>
              </Article>

              <Article id="cgu-4" num="§4" title="Prix & paiement">
                <p>
                  Les prix sont fixés en euros TTC, affichés à la validation du
                  devis. Le paiement s'effectue à la commande via Stripe
                  Connect. Les fonds sont conservés en séquestre et libérés au
                  Développeur à la validation de chaque module. BYU applique
                  une commission unique de cinq pour cent (5 %) du montant
                  total, prélevée sur la part du Développeur.
                </p>
              </Article>

              <Article id="cgu-5" num="§5" title="Propriété intellectuelle">
                <p>
                  À la validation finale et au paiement intégral d'un module,
                  le Développeur cède au Client, à titre exclusif et pour la
                  durée légale maximale, l'ensemble des droits patrimoniaux sur
                  les livrables : droits de reproduction, de représentation,
                  d'adaptation et d'exploitation commerciale, pour le monde
                  entier. Les outils, briques techniques réutilisables et
                  savoir-faire préexistants du Développeur restent sa
                  propriété.
                </p>
              </Article>

              <Article id="cgu-6" num="§6" title="Responsabilité">
                <p>
                  BYU met tout en œuvre pour garantir la qualité des
                  Développeurs référencés (vérification d'identité, notation
                  continue, système de révision). BYU ne saurait toutefois
                  être tenue responsable des retards ou défauts imputables à
                  un Développeur. En cas de litige, BYU active un processus de
                  médiation amiable et, le cas échéant, remboursement via
                  l'escrow.
                </p>
              </Article>

              <Article id="cgu-7" num="§7" title="Données personnelles">
                <p>
                  Le traitement des données personnelles est régi par la
                  Politique de confidentialité accessible à la section{" "}
                  <a href="#confidentialite" className="text-violet hover:underline">
                    §confidentialité
                  </a>
                  . Les Utilisateurs disposent des droits prévus par le
                  règlement (UE) 2016/679 (RGPD).
                </p>
              </Article>

              <Article id="cgu-8" num="§8" title="Résiliation">
                <p>
                  Tout Utilisateur peut résilier son compte à tout moment,
                  sous réserve de la bonne exécution des projets en cours. BYU
                  se réserve le droit de résilier unilatéralement un compte en
                  cas de manquement grave aux présentes, avec préavis de
                  quinze (15) jours sauf urgence caractérisée.
                </p>
              </Article>

              <Article id="cgu-9" num="§9" title="Litiges">
                <p>
                  Conformément à l'article L.612-1 du Code de la consommation,
                  le Client consommateur peut recourir gratuitement au
                  Médiateur de la consommation. À défaut de règlement amiable
                  dans un délai de soixante (60) jours, les parties saisiront
                  le tribunal compétent.
                </p>
              </Article>

              <Article id="cgu-10" num="§10" title="Loi applicable & juridiction">
                <p>
                  Les présentes CGU sont soumises au droit français. Tout
                  litige relatif à leur formation, interprétation ou exécution
                  relève de la compétence exclusive des tribunaux du ressort
                  de la Cour d'appel de Paris, sous réserve des règles
                  impératives protectrices du consommateur.
                </p>
              </Article>

              <Article id="cgu-11" num="§11" title="Modifications">
                <p>
                  BYU se réserve le droit de modifier les présentes CGU à tout
                  moment. Les Utilisateurs en sont informés par email trente
                  (30) jours avant l'entrée en vigueur des modifications
                  substantielles. La poursuite de l'utilisation vaut
                  acceptation.
                </p>
              </Article>

              <Article id="cgu-12" num="§12" title="Contact">
                <p>
                  Pour toute question relative aux présentes CGU :{" "}
                  <a href="mailto:legal@byu.dev" className="text-violet hover:underline">
                    legal@byu.dev
                  </a>
                  . Service juridique, BYU SAS, 15 rue de la Paix, 75002 Paris.
                </p>
              </Article>
            </article>

            {/* Confidentialité */}
            <article
              id="confidentialite"
              className="card p-6 md:p-10 scroll-mt-20 space-y-6"
            >
              <header className="border-b border-border pb-5">
                <p className="font-mono text-[11px] text-violet tracking-[0.22em] uppercase">
                  section 03
                </p>
                <h2 className="mt-3 text-[28px] md:text-[34px] font-display font-bold tracking-tightest2 text-fg">
                  Politique de confidentialité
                </h2>
                <p className="mt-2 text-fg3 text-[13.5px]">
                  Conforme au Règlement (UE) 2016/679 du 27 avril 2016 (RGPD)
                  et à la loi Informatique et Libertés du 6 janvier 1978
                  modifiée.
                </p>
              </header>

              <Article id="conf-donnees" num="§" title="Données collectées">
                <p>
                  Nous collectons les données suivantes : identité (nom,
                  prénom), coordonnées (email, téléphone), données
                  professionnelles (portfolio, compétences, tarifs), données
                  de paiement (via Stripe, non stockées par BYU), données de
                  connexion (logs, IP, user-agent) et contenu échangé sur la
                  plateforme.
                </p>
              </Article>

              <Article id="conf-finalites" num="§" title="Finalités">
                <p>
                  Les données sont traitées pour : (a) fourniture et
                  amélioration du service, (b) matching Client ↔ Développeur,
                  (c) gestion du paiement et de la facturation, (d) sécurité
                  et lutte contre la fraude, (e) obligations légales
                  (comptable, fiscal), (f) communication relative à votre
                  compte.
                </p>
              </Article>

              <Article id="conf-base" num="§" title="Base légale">
                <p>
                  Le traitement repose sur l'exécution du contrat (CGU),
                  l'intérêt légitime de BYU (sécurité, amélioration du
                  service), le respect d'obligations légales (comptabilité,
                  KYC) et, pour certaines communications, le consentement
                  explicite de l'Utilisateur.
                </p>
              </Article>

              <Article id="conf-destinataires" num="§" title="Destinataires">
                <p>
                  Les données sont accessibles aux équipes BYU habilitées
                  (support, engineering, finance), à nos sous-traitants
                  techniques (Vercel, Supabase, Stripe) et, sur réquisition
                  légale, aux autorités compétentes. Aucune donnée n'est
                  revendue à des tiers commerciaux.
                </p>
              </Article>

              <Article id="conf-duree" num="§" title="Durée de conservation">
                <p>
                  Données de compte : actives pendant la durée de la relation,
                  archivées trois (3) ans après le dernier usage. Données de
                  facturation : dix (10) ans (obligation comptable). Logs de
                  connexion : un (1) an. Contenu de projets : deux (2) ans
                  après livraison.
                </p>
              </Article>

              <Article id="conf-droits" num="§" title="Vos droits">
                <p>
                  Vous disposez des droits d'accès, de rectification,
                  d'effacement, de portabilité, de limitation, d'opposition, et
                  du droit de retirer votre consentement à tout moment. Pour
                  exercer ces droits :{" "}
                  <a href="mailto:dpo@byu.dev" className="text-violet hover:underline">
                    dpo@byu.dev
                  </a>
                  . Réponse sous trente (30) jours.
                </p>
              </Article>

              <Article id="conf-cookies" num="§" title="Cookies">
                <p>
                  BYU utilise des cookies strictement nécessaires
                  (authentification, session), des cookies de mesure d'audience
                  anonymisés, et, sous réserve de votre consentement, des
                  cookies analytiques. Vous pouvez gérer vos préférences à
                  tout moment via le bandeau de consentement ou les paramètres
                  de votre navigateur.
                </p>
              </Article>

              <Article id="conf-dpo" num="§" title="DPO & CNIL">
                <p>
                  Délégué à la Protection des Données :{" "}
                  <a href="mailto:dpo@byu.dev" className="text-violet hover:underline">
                    dpo@byu.dev
                  </a>
                  . En cas de désaccord persistant, vous avez le droit
                  d'introduire une réclamation auprès de la Commission
                  Nationale de l'Informatique et des Libertés (CNIL), 3 place
                  de Fontenoy, 75007 Paris —{" "}
                  <a
                    href="https://www.cnil.fr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet hover:underline"
                  >
                    cnil.fr
                  </a>
                  .
                </p>
              </Article>
            </article>

            <p className="font-mono text-[11px] text-fg4 text-center pt-4">
              $ byu --legal · v.2026.04 · dernière mise à jour 01 avril 2026
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function Article({
  id,
  num,
  title,
  children,
}: {
  id: string;
  num: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-20 border-t border-border pt-6">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[11px] text-violet tracking-[0.2em]">
          {num}
        </span>
        <h3 className="font-display font-bold text-[18px] text-fg">{title}</h3>
      </div>
      <div className="mt-3 text-[14px] text-fg2 leading-[1.75] space-y-3">
        {children}
      </div>
    </div>
  );
}
