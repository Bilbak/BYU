import type { ModuleKind } from "@/types/db";

export const SITE_NAME = "BYU";
export const SITE_TAGLINE = "BY YOU";
export const SITE_DESCRIPTION =
  "La marketplace IA qui livre votre projet digital en quelques jours. Un brief, une IA qui décompose, des développeurs notés qui exécutent.";

export const KIND_LABELS: Record<ModuleKind, { fr: string; emoji: string; color: string }> = {
  site:    { fr: "Site internet",       emoji: "🌐", color: "#00D4AA" },
  app:     { fr: "Application mobile",  emoji: "📱", color: "#7C5CFF" },
  landing: { fr: "Landing page",        emoji: "⚡", color: "#FFB940" },
  shop:    { fr: "E-commerce",          emoji: "🛒", color: "#00C8FF" },
  dash:    { fr: "Dashboard",           emoji: "📊", color: "#9B82FF" },
  ai:      { fr: "Outil IA",            emoji: "🤖", color: "#7C5CFF" },
  brand:   { fr: "Identité visuelle",   emoji: "🎨", color: "#FFB940" },
  api:     { fr: "API & back-end",      emoji: "🧩", color: "#00D4AA" },
};

export type ServiceCategory = {
  kind: ModuleKind;
  title: string;
  subtitle: string;
  priceFrom: number;
  priceTo: number;
  etaDays: string;
  accentColor: string;
};

export const SERVICES: ServiceCategory[] = [
  { kind: "site",    title: "Site internet",      subtitle: "Vitrine, blog, portfolio — pensé conversion.",          priceFrom: 890,  priceTo: 5990, etaDays: "5",  accentColor: "#00D4AA" },
  { kind: "app",     title: "Application mobile", subtitle: "iOS + Android natif via React Native / Expo.",          priceFrom: 2490, priceTo: 8990, etaDays: "14", accentColor: "#7C5CFF" },
  { kind: "landing", title: "Landing page",        subtitle: "Une page qui convertit — prête en 48h.",               priceFrom: 490,  priceTo: 1990, etaDays: "2",  accentColor: "#FFB940" },
  { kind: "shop",    title: "E-commerce",          subtitle: "Shopify / WooCommerce / custom.",                      priceFrom: 1890, priceTo: 6990, etaDays: "7",  accentColor: "#00C8FF" },
  { kind: "dash",    title: "Dashboard interne",   subtitle: "Admin, CRM, back-office, BI.",                         priceFrom: 1490, priceTo: 4990, etaDays: "10", accentColor: "#9B82FF" },
  { kind: "ai",      title: "Outil IA",            subtitle: "Chatbot, agent, automation LLM.",                      priceFrom: 990,  priceTo: 3990, etaDays: "6",  accentColor: "#7C5CFF" },
  { kind: "brand",   title: "Identité visuelle",   subtitle: "Logo, charte graphique, templates.",                   priceFrom: 590,  priceTo: 1990, etaDays: "3",  accentColor: "#FFB940" },
  { kind: "api",     title: "API & back-end",       subtitle: "REST, GraphQL, microservices.",                        priceFrom: 1290, priceTo: 4990, etaDays: "8",  accentColor: "#00D4AA" },
];

export const STEPS = [
  { n: "01", title: "Décrivez votre projet",      text: "Un brief en français, aussi simple qu'un message. Notre IA comprend même les idées floues." },
  { n: "02", title: "L'IA décompose",             text: "Elle découpe en modules (site, design, back, API…) avec prix et délai pour chacun." },
  { n: "03", title: "Les devs acceptent en 60s",  text: "Chaque module est offert au meilleur dev selon son score. Comme Uber Eats pour le code." },
  { n: "04", title: "Livraison & paiement escrow",text: "Vous validez, le dev est payé. Pas de surprise, pas de ghosting. Révisions incluses." },
];

export const STATS = [
  { value: "500+", label: "Projets livrés" },
  { value: "98%",  label: "Clients satisfaits" },
  { value: "72h",  label: "Délai moyen MVP" },
  { value: "5%",   label: "Commission unique" },
];

export const TESTIMONIALS = [
  { name: "Camille L.", role: "Fondatrice, Studio Kairos", text: "J'ai eu mon site + identité visuelle en 6 jours. Le dev et le designer se sont coordonnés. Je n'ai presque rien eu à faire." },
  { name: "Yanis M.",   role: "CEO, Formly",               text: "MVP mobile livré en 12 jours. Prix fixe, zéro dérive, zéro ghost. On a déjà relancé 2 projets." },
  { name: "Inès T.",    role: "Marketing, DataCloud",      text: "La landing était en ligne un vendredi soir. +40% de conversion vs notre ancienne. Je recommande les yeux fermés." },
  { name: "Rayan B.",   role: "CTO, Norflow",              text: "L'intégration de notre API a pris 8 jours. Le dev senior a même anticipé les edge cases qu'on n'avait pas vus." },
];

export const TECH_STACKS = [
  "Next.js", "React", "Vue", "Nuxt", "Remix", "Svelte", "Astro",
  "Node", "Express", "Fastify", "NestJS", "Bun",
  "Python", "Django", "FastAPI",
  "Go", "Rust", "Kotlin", "Swift",
  "PostgreSQL", "MongoDB", "Redis", "Supabase", "Firebase",
  "React Native", "Expo", "Flutter",
  "Tailwind", "Figma", "Framer", "Webflow",
  "Stripe", "OpenAI", "LangChain", "Claude",
  "TypeScript", "GraphQL", "Docker", "K8s",
];

export const SHOWCASE_DEVS = [
  { name: "Yasmine K.", specialty: "Front-end Senior",   stack: ["Next.js", "React", "Tailwind"], rating: 5.0, jobs: 47 },
  { name: "Amir D.",    specialty: "Back-end / API",     stack: ["Node", "Postgres", "Go"],       rating: 4.9, jobs: 38 },
  { name: "Léa R.",     specialty: "Designer produit",   stack: ["Figma", "Framer", "Motion"],    rating: 5.0, jobs: 62 },
  { name: "Théo B.",    specialty: "Mobile",             stack: ["React Native", "Swift"],        rating: 4.8, jobs: 29 },
  { name: "Naïma S.",   specialty: "IA / LLM",           stack: ["Python", "LangChain", "OpenAI"],rating: 4.9, jobs: 21 },
  { name: "Marcus V.",  specialty: "DevOps / Infra",     stack: ["Docker", "K8s", "AWS"],         rating: 4.9, jobs: 33 },
];

export const FAQ = [
  { q: "Qui sont les développeurs BYU ?",       a: "Des freelances vérifiés, notés sur chaque mission. On ne prend que les profils avec 4★+ et portfolio vérifié." },
  { q: "Comment se passe le paiement ?",        a: "Vous payez au début, l'argent est en escrow Stripe. Il n'est libéré au dev qu'à la validation de chaque module. Commission BYU : 5%." },
  { q: "Et si je ne suis pas satisfait ?",      a: "Chaque module a un cycle de révision inclus. Si rien ne va, l'escrow est remboursé. Notre support intervient en < 2h." },
  { q: "Combien de temps pour un projet ?",     a: "De 48h (landing) à 14 jours (app mobile complète). La décomposition IA vous donne un délai précis, garanti contractuellement." },
  { q: "C'est quoi la différence avec Malt ?",  a: "Malt vous laisse chercher seul. BYU décompose votre projet en modules, assigne automatiquement les devs qualifiés, et sécurise le tout." },
  { q: "À qui appartient le code livré ?",      a: "À vous, totalement. Code source, design, assets, droits de propriété intellectuelle — tout est cédé dans le contrat de livraison." },
  { q: "Comment devenir développeur BYU ?",     a: "Inscrivez-vous comme dev, complétez votre profil (stack, kinds), et on vérifie votre portfolio sous 48h." },
];

export function formatEUR(n: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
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
