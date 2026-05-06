import type { ModuleKind } from "@/types/db";

export const SITE_NAME = "BYU";
export const SITE_TAGLINE = "BY YOU";
export const SITE_DESCRIPTION =
  "La marketplace IA qui livre votre projet digital en quelques jours. Un brief, une IA qui décompose, des développeurs notés qui exécutent.";

export type ServiceCategory = {
  kind: ModuleKind;
  title: string;
  subtitle: string;
  emoji: string;
  priceFrom: number;
  priceTo: number;
  etaDays: string;
  bg: string;
  fg: string;
  features: string[];
};

export const SERVICES: ServiceCategory[] = [
  {
    kind: "site",
    title: "Site internet",
    subtitle: "Vitrine, blog, portfolio — pensé conversion.",
    emoji: "🌐",
    priceFrom: 890,
    priceTo: 5990,
    etaDays: "5 jours",
    bg: "#0A0B10",
    fg: "#B4FF3D",
    features: ["Design sur-mesure", "CMS & SEO", "Responsive mobile", "Hébergement 1 an inclus"],
  },
  {
    kind: "app",
    title: "Application mobile",
    subtitle: "iOS + Android natif via React Native / Expo.",
    emoji: "📱",
    priceFrom: 2490,
    priceTo: 8990,
    etaDays: "14 jours",
    bg: "#3D4CFF",
    fg: "#FFFFFF",
    features: ["iOS & Android", "Push notifications", "Auth & paiement", "Publication stores"],
  },
  {
    kind: "landing",
    title: "Landing page",
    subtitle: "Une page qui convertit — prête en 48h.",
    emoji: "⚡",
    priceFrom: 490,
    priceTo: 1990,
    etaDays: "48 heures",
    bg: "#E4E7FF",
    fg: "#1E2BDB",
    features: ["1 page hautement convertissante", "A/B tests", "Analytics", "Copy pro inclus"],
  },
  {
    kind: "shop",
    title: "E-commerce",
    subtitle: "Shopify / WooCommerce / custom.",
    emoji: "🛒",
    priceFrom: 1890,
    priceTo: 6990,
    etaDays: "7 jours",
    bg: "#141640",
    fg: "#B4FF3D",
    features: ["Catalogue produits", "Paiement Stripe/PayPal", "Dashboard admin", "Suivi commandes"],
  },
  {
    kind: "dash",
    title: "Dashboard interne",
    subtitle: "Admin, CRM, back-office, BI.",
    emoji: "📊",
    priceFrom: 1490,
    priceTo: 4990,
    etaDays: "10 jours",
    bg: "#B4FF3D",
    fg: "#0A0B10",
    features: ["Auth & rôles", "Graphiques temps-réel", "Exports", "API connectée"],
  },
  {
    kind: "ai",
    title: "Outil IA",
    subtitle: "Chatbot, agent, automation LLM.",
    emoji: "🤖",
    priceFrom: 990,
    priceTo: 3990,
    etaDays: "6 jours",
    bg: "#0A0B10",
    fg: "#3D4CFF",
    features: ["OpenAI / Claude / Mistral", "RAG & mémoire", "Intégration Slack/Discord", "Analytics d'usage"],
  },
  {
    kind: "brand",
    title: "Identité visuelle",
    subtitle: "Logo, charte, templates réseaux.",
    emoji: "🎨",
    priceFrom: 590,
    priceTo: 1990,
    etaDays: "3 jours",
    bg: "#FFD84D",
    fg: "#0A0B10",
    features: ["Logo SVG + variantes", "Charte complète", "Templates Canva", "Guidelines PDF"],
  },
  {
    kind: "api",
    title: "API & back-end",
    subtitle: "REST, GraphQL, microservices.",
    emoji: "🧩",
    priceFrom: 1290,
    priceTo: 4990,
    etaDays: "8 jours",
    bg: "#0C3440",
    fg: "#7FE3D9",
    features: ["Node / Go / Python", "Postgres / Supabase", "Auth & webhooks", "Docs Swagger"],
  },
];

export const STATS = [
  { value: "500+", label: "Projets livrés" },
  { value: "98%", label: "Clients satisfaits" },
  { value: "72h", label: "Délai moyen MVP" },
  { value: "5%", label: "Commission unique" },
];

export const STEPS = [
  {
    n: "01",
    title: "Décrivez votre projet",
    text: "Un brief en français, aussi simple qu'un message. Notre IA comprend même les idées floues.",
  },
  {
    n: "02",
    title: "L'IA décompose",
    text: "Elle découpe votre projet en modules (site, design, back, API…) avec prix et délai pour chacun.",
  },
  {
    n: "03",
    title: "Les devs acceptent en 60s",
    text: "Chaque module est offert au meilleur développeur selon son score. Comme Uber Eats pour le code.",
  },
  {
    n: "04",
    title: "Livraison & paiement escrow",
    text: "Vous validez, le dev est payé. Pas de surprise, pas de ghosting. Révisions incluses.",
  },
];

export const FAQ = [
  {
    q: "Qui sont les développeurs BYU ?",
    a: "Des freelances vérifiés, notés sur chaque mission. On ne prend que les profils avec 4★+ et portfolio vérifié. Vous voyez leur rating, stack et nombre de missions livrées avant toute affectation.",
  },
  {
    q: "Comment se passe le paiement ?",
    a: "Vous payez au début du projet, mais l'argent est en escrow Stripe. Il n'est libéré au dev qu'à la validation de chaque module. Commission BYU : 5% sur le total.",
  },
  {
    q: "Et si je ne suis pas satisfait ?",
    a: "Chaque module a un cycle de révision inclus. Si rien ne va, l'escrow est remboursé et vous ne payez rien. Notre support humain intervient en < 2h.",
  },
  {
    q: "Combien de temps pour un projet ?",
    a: "De 48h (landing page) à 14 jours (app mobile complète). La décomposition IA vous donne un délai précis dès le devis, garanti contractuellement.",
  },
  {
    q: "Je peux utiliser mon propre développeur ?",
    a: "Oui — vous pouvez inviter un dev externe. Il sera intégré au flow BYU (escrow, suivi, livraison) sans passer par notre système de matching.",
  },
  {
    q: "C'est quoi la différence avec Malt ou Fiverr ?",
    a: "Malt/Fiverr vous laissent chercher un freelance seul. BYU décompose votre projet en modules, assigne automatiquement les devs qualifiés, et sécurise le tout. Vous ne gérez rien.",
  },
  {
    q: "À qui appartient le code une fois livré ?",
    a: "À vous, totalement. Code source, design, assets, droits de propriété intellectuelle — tout est cédé dans le contrat de livraison. Aucune licence ou verrou.",
  },
  {
    q: "Vous prenez quelle taille de projet ?",
    a: "De 500€ à 50 000€ par projet. Au-delà, on passe en mode enterprise avec un account manager dédié (contact@byu.dev).",
  },
  {
    q: "Et la confidentialité ? NDA ?",
    a: "Chaque dev signe un NDA standard avant accès au brief. Vous pouvez uploader un NDA custom ; on le fait signer au dev avant attribution.",
  },
  {
    q: "Je veux travailler en continu avec le même dev",
    a: "Possible — une fois un dev livré et évalué 4★+, vous pouvez le rappeler directement sur tous vos futurs projets, sans passer par le matching automatique.",
  },
  {
    q: "Comment devenir développeur BYU ?",
    a: "Inscrivez-vous en tant que dev, complétez votre profil (stack, kinds), et on vérifie votre portfolio sous 48h. Une fois validé, vous recevez des missions à accepter/refuser en 60s.",
  },
  {
    q: "Vous avez un SLA ?",
    a: "Oui — support <2h ouvrées, livraison dans le délai contractuel (pénalités sinon), uptime plateforme 99.9%. Détails sur la page Status.",
  },
];

export const TESTIMONIALS = [
  {
    name: "Camille L.",
    role: "Fondatrice, Studio Kairos",
    text: "J'ai eu mon site + identité visuelle en 6 jours. Le dev et le designer se sont coordonnés entre eux. Je n'ai presque rien eu à faire.",
  },
  {
    name: "Yanis M.",
    role: "CEO, Formly",
    text: "Notre MVP d'app mobile livré en 12 jours. Prix fixe, zéro dérive, zéro ghost. On a déjà relancé 2 autres projets.",
  },
  {
    name: "Inès T.",
    role: "Marketing, DataCloud",
    text: "La landing était en ligne un vendredi soir. On a fait +40% de conversion vs notre ancienne. Je recommande les yeux fermés.",
  },
];

export const SHOWCASE_DEVS = [
  { name: "Yasmine K.", specialty: "Front-end Senior", stack: ["Next.js", "React", "Tailwind"], rating: 5.0, jobs: 47 },
  { name: "Amir D.", specialty: "Back-end / API", stack: ["Node", "Postgres", "Go"], rating: 4.9, jobs: 38 },
  { name: "Léa R.", specialty: "Designer produit", stack: ["Figma", "Framer", "Motion"], rating: 5.0, jobs: 62 },
  { name: "Théo B.", specialty: "Mobile", stack: ["React Native", "Swift", "Kotlin"], rating: 4.8, jobs: 29 },
  { name: "Naïma S.", specialty: "IA / LLM", stack: ["Python", "LangChain", "OpenAI"], rating: 4.9, jobs: 21 },
];

export function formatEUR(n: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatDateFR(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatRelativeFR(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const diff = Math.round((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 604800) return `il y a ${Math.floor(diff / 86400)} j`;
  return formatDateFR(d);
}

export const TECH_STACKS = [
  "Next.js", "React", "Vue", "Nuxt", "Remix", "Svelte", "Astro",
  "Node", "Express", "Fastify", "NestJS", "Bun", "Deno",
  "Python", "Django", "FastAPI", "Flask",
  "Go", "Rust", "Ruby", "Rails", "Java", "Kotlin", "Swift",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Supabase", "Firebase", "Prisma",
  "React Native", "Expo", "Flutter",
  "Tailwind", "CSS", "Sass", "styled-components",
  "Figma", "Framer", "Webflow", "Shopify", "WordPress",
  "Stripe", "OpenAI", "LangChain", "Vercel", "AWS", "GCP",
  "TypeScript", "JavaScript", "GraphQL", "REST", "WebSocket",
  "Docker", "K8s", "GitHub Actions",
];

export const KIND_LABELS: Record<string, { fr: string; emoji: string }> = {
  site: { fr: "Site internet", emoji: "🌐" },
  app: { fr: "Application mobile", emoji: "📱" },
  landing: { fr: "Landing page", emoji: "⚡" },
  shop: { fr: "E-commerce", emoji: "🛒" },
  dash: { fr: "Dashboard", emoji: "📊" },
  ai: { fr: "Outil IA", emoji: "🤖" },
  brand: { fr: "Identité visuelle", emoji: "🎨" },
  api: { fr: "API & back-end", emoji: "🧩" },
};

export const SUPPORT_EMAILS = {
  hello: "hello@byu.dev",
  support: "support@byu.dev",
  devs: "devs@byu.dev",
  jobs: "jobs@byu.dev",
  dpo: "dpo@byu.dev",
  press: "press@byu.dev",
};
