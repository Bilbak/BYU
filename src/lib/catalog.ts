import type { ModuleKind } from "@/types/db";

/**
 * Catalogue de commande BYU.
 * Source de vérité des prix : utilisé côté client pour l'aperçu ET côté serveur
 * (server action) pour recalculer le devis — le client ne fixe jamais le prix.
 */

export type Tier = { id: string; label: string; detail: string; price: number; days: number };
export type Addon = { id: string; label: string; detail: string; price: number; days: number };

export type Offer = {
  kind: ModuleKind;
  title: string;
  pitch: string;
  includes: string[];
  tiers: Tier[];
  addons: Addon[];
};

export const OFFERS: Offer[] = [
  {
    kind: "site",
    title: "Site internet",
    pitch: "Vitrine, blog ou portfolio, pensé pour convertir.",
    includes: ["Design sur mesure", "Responsive mobile", "SEO de base", "Formulaire de contact", "Mise en ligne"],
    tiers: [
      { id: "s",  label: "Essentiel", detail: "Jusqu'à 3 pages", price: 890,  days: 5 },
      { id: "m",  label: "Pro",       detail: "Jusqu'à 8 pages", price: 1990, days: 8 },
      { id: "l",  label: "Premium",   detail: "Jusqu'à 15 pages + animations", price: 3990, days: 12 },
    ],
    addons: [
      { id: "cms",   label: "CMS / back-office", detail: "Modifiez vos contenus vous-même", price: 490, days: 2 },
      { id: "blog",  label: "Blog",              detail: "Articles, catégories, RSS",       price: 390, days: 1 },
      { id: "i18n",  label: "Multilingue",       detail: "Jusqu'à 3 langues",               price: 590, days: 2 },
      { id: "book",  label: "Prise de rendez-vous", detail: "Calendrier + confirmations email", price: 450, days: 2 },
      { id: "seo",   label: "SEO avancé",        detail: "Audit, balisage, sitemap, perf",  price: 390, days: 1 },
    ],
  },
  {
    kind: "landing",
    title: "Landing page",
    pitch: "Une page qui convertit, en ligne en 48h.",
    includes: ["Copywriting relu", "Design sur mesure", "Formulaire / CTA", "Analytics"],
    tiers: [
      { id: "s", label: "Express",  detail: "1 page, 5 sections",          price: 490,  days: 2 },
      { id: "m", label: "Conversion", detail: "1 page, 10 sections + animations", price: 990,  days: 3 },
    ],
    addons: [
      { id: "ab",    label: "A/B testing",   detail: "2 variantes + suivi",     price: 290, days: 1 },
      { id: "crm",   label: "Connexion CRM", detail: "HubSpot, Brevo, Notion…", price: 250, days: 1 },
      { id: "copy",  label: "Rédaction complète", detail: "Textes écrits par un copywriter", price: 350, days: 1 },
    ],
  },
  {
    kind: "shop",
    title: "E-commerce",
    pitch: "Boutique en ligne prête à vendre.",
    includes: ["Catalogue produits", "Panier + paiement", "Gestion des commandes", "Emails transactionnels"],
    tiers: [
      { id: "s", label: "Starter", detail: "Jusqu'à 30 produits", price: 1890, days: 7 },
      { id: "m", label: "Business", detail: "Jusqu'à 300 produits + variantes", price: 3490, days: 10 },
      { id: "l", label: "Sur mesure", detail: "Catalogue illimité, logique custom", price: 6490, days: 18 },
    ],
    addons: [
      { id: "import",   label: "Import catalogue", detail: "Depuis CSV / ancien site", price: 390, days: 1 },
      { id: "shipping", label: "Transporteurs",    detail: "Colissimo, Mondial Relay…", price: 450, days: 2 },
      { id: "subs",     label: "Abonnements",      detail: "Paiement récurrent",        price: 790, days: 3 },
      { id: "i18n",     label: "Multidevise / multilingue", detail: "", price: 690, days: 2 },
    ],
  },
  {
    kind: "app",
    title: "Application mobile",
    pitch: "iOS + Android, publiée sur les stores.",
    includes: ["React Native / Expo", "iOS + Android", "Authentification", "Publication stores"],
    tiers: [
      { id: "s", label: "MVP",      detail: "Jusqu'à 5 écrans",  price: 2490, days: 14 },
      { id: "m", label: "Standard", detail: "Jusqu'à 12 écrans", price: 4990, days: 21 },
      { id: "l", label: "Avancé",   detail: "20+ écrans, logique complexe", price: 8990, days: 35 },
    ],
    addons: [
      { id: "pay",   label: "Paiements in-app", detail: "Stripe / achats intégrés", price: 690, days: 3 },
      { id: "push",  label: "Notifications push", detail: "",                      price: 350, days: 1 },
      { id: "chat",  label: "Messagerie",        detail: "Chat temps réel",         price: 990, days: 4 },
      { id: "geo",   label: "Géolocalisation / carte", detail: "",                 price: 590, days: 2 },
      { id: "admin", label: "Back-office web",   detail: "Gérez users et contenus", price: 1290, days: 5 },
    ],
  },
  {
    kind: "dash",
    title: "Dashboard / outil interne",
    pitch: "Admin, CRM, back-office, BI.",
    includes: ["Authentification + rôles", "Tableaux & filtres", "Export CSV", "Hébergement"],
    tiers: [
      { id: "s", label: "Simple",   detail: "3 vues / 1 source de données", price: 1490, days: 8 },
      { id: "m", label: "Complet",  detail: "8 vues / plusieurs sources",   price: 3490, days: 14 },
    ],
    addons: [
      { id: "charts", label: "Graphiques & KPI", detail: "", price: 450, days: 2 },
      { id: "sync",   label: "Synchro outils",   detail: "Google Sheets, Airtable, ERP…", price: 690, days: 3 },
    ],
  },
  {
    kind: "ai",
    title: "Outil IA",
    pitch: "Chatbot, agent, automatisation LLM.",
    includes: ["Cadrage du cas d'usage", "Intégration LLM", "Interface de test", "Documentation"],
    tiers: [
      { id: "s", label: "Chatbot",      detail: "FAQ / support sur vos documents", price: 990,  days: 6 },
      { id: "m", label: "Agent métier", detail: "Actions sur vos outils",          price: 2490, days: 12 },
    ],
    addons: [
      { id: "widget", label: "Widget site web", detail: "Intégration sur votre site", price: 290, days: 1 },
      { id: "voice",  label: "Voix",            detail: "Speech-to-text + synthèse",  price: 790, days: 3 },
    ],
  },
  {
    kind: "brand",
    title: "Identité visuelle",
    pitch: "Logo, charte graphique, templates.",
    includes: ["Logo + déclinaisons", "Palette & typographies", "Fichiers sources"],
    tiers: [
      { id: "s", label: "Logo",            detail: "3 propositions, 2 retours", price: 590,  days: 3 },
      { id: "m", label: "Charte complète", detail: "Logo + guide de marque",    price: 1490, days: 6 },
    ],
    addons: [
      { id: "social", label: "Kit réseaux sociaux", detail: "Templates posts & stories", price: 290, days: 1 },
      { id: "print",  label: "Print",               detail: "Cartes de visite, flyers",   price: 250, days: 1 },
    ],
  },
  {
    kind: "api",
    title: "API & back-end",
    pitch: "REST, GraphQL, intégrations, microservices.",
    includes: ["Base de données", "API documentée", "Tests", "Déploiement"],
    tiers: [
      { id: "s", label: "Intégration", detail: "Connecter 1–2 services existants", price: 1290, days: 6 },
      { id: "m", label: "API complète", detail: "Back-end sur mesure",              price: 3490, days: 14 },
    ],
    addons: [
      { id: "auth",   label: "Auth & rôles",    detail: "", price: 450, days: 2 },
      { id: "webhook", label: "Webhooks / jobs", detail: "Tâches planifiées", price: 390, days: 2 },
    ],
  },
];

export const SERVICE_FEE_RATE = 0.05;
/** Livraison express : +30 % sur le sous-total, délai réduit de 40 %. */
export const RUSH = { rate: 0.3, speedup: 0.6 };

export type OrderItemInput = { kind: ModuleKind; tier: string; addons: string[] };
export type OrderInput = {
  title: string;
  brief: string;
  items: OrderItemInput[];
  rush: boolean;
  /** true = projet hors catalogue, chiffré manuellement par l'équipe */
  custom: boolean;
};

export type QuoteLine = {
  kind: ModuleKind;
  title: string;
  tierLabel: string;
  addons: Addon[];
  price: number;
  days: number;
};

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  rushFee: number;
  serviceFee: number;
  total: number;
  days: number;
};

export function getOffer(kind: string) {
  return OFFERS.find((o) => o.kind === kind);
}

/** Calcule un devis à partir d'une sélection. Ignore silencieusement les IDs inconnus. */
export function computeQuote(items: OrderItemInput[], rush: boolean): Quote {
  const lines: QuoteLine[] = [];
  for (const it of items) {
    const offer = getOffer(it.kind);
    const tier = offer?.tiers.find((t) => t.id === it.tier);
    if (!offer || !tier) continue;
    const addons = offer.addons.filter((a) => it.addons.includes(a.id));
    lines.push({
      kind: offer.kind,
      title: offer.title,
      tierLabel: tier.label,
      addons,
      price: tier.price + addons.reduce((s, a) => s + a.price, 0),
      days: tier.days + addons.reduce((s, a) => s + a.days, 0),
    });
  }
  const base = lines.reduce((s, l) => s + l.price, 0);
  const rushFee = rush ? Math.round(base * RUSH.rate) : 0;
  const subtotal = base + rushFee;
  const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
  // Les modules sont menés en parallèle par des devs différents : délai = le plus long.
  const rawDays = lines.length ? Math.max(...lines.map((l) => l.days)) : 0;
  const days = rush ? Math.max(1, Math.ceil(rawDays * RUSH.speedup)) : rawDays;
  return { lines, subtotal: base, rushFee, serviceFee, total: subtotal + serviceFee, days };
}

export function describeLine(l: QuoteLine) {
  const parts = [`Formule ${l.tierLabel}`];
  if (l.addons.length) parts.push(`Options : ${l.addons.map((a) => a.label).join(", ")}`);
  return parts.join(" · ");
}

/** Nombre de révisions incluses par module avant arbitrage BYU. */
export const MAX_REVISIONS = 3;
