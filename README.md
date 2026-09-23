# BYU

Base réutilisable pour produire rapidement des **sites vitrines B2B** (PME, artisans, cabinets),
sans repartir de zéro à chaque client.

> ⚠️ Ce dépôt ne stocke **pas** de sites clients complets : uniquement un **starter**, une
> **bibliothèque de composants** et des **modèles de démo**. Les sites clients sont générés à part
> via `pnpm new-client`.

## Stack

- **[Astro](https://astro.build)** — sites statiques rapides, zéro JS par défaut (idéal SEO/perf).
- **[Tailwind CSS](https://tailwindcss.com)** — thème centralisé par variables.
- **TypeScript strict** — fiabilité.
- **pnpm + Turborepo** — monorepo.

## Arborescence

```
BYU/
├─ apps/
│  ├─ starter/          # base clonée pour chaque client (Astro)
│  └─ demos/            # (Lot 3) démos pour prospects
├─ packages/
│  ├─ ui/               # (Lot 2) bibliothèque de composants
│  ├─ config-tailwind/  # preset Tailwind partagé (tokens ↔ theme.ts)
│  ├─ config-eslint/    # config ESLint partagée
│  └─ config-tsconfig/  # tsconfig strict partagé
├─ scripts/
│  └─ new-client.mjs    # génère un projet client autonome
├─ docs/                # procédures (nouveau client, recette, déploiement)
└─ .github/             # CI (lint, typecheck, build, audit, gitleaks) + Dependabot
```

## Démarrage rapide

```bash
# Prérequis : Node >= 20, pnpm (via `corepack enable`)
pnpm install

# Lancer le starter en local
pnpm --filter @byu/starter dev      # http://localhost:4321

# Qualité
pnpm lint
pnpm typecheck
pnpm build
```

## Créer un site client

```bash
pnpm new-client cabinet-durand
```

Le projet est généré **hors du dépôt** (par défaut `../cabinet-durand`), autonome et prêt à
déployer. Voir [`docs/nouveau-client.md`](docs/nouveau-client.md).

## Personnalisation d'un client

| Besoin                | Fichier                              |
| --------------------- | ------------------------------------ |
| Charte (couleurs…)    | `src/config/theme.ts`                |
| Contenu / coordonnées | `src/config/site.ts`                 |
| Variables d'env       | `.env` (copié depuis `.env.example`) |

## Sécurité & conformité

- En-têtes de sécurité (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) : `apps/starter/public/_headers`.
- Bandeau cookies RGPD, aucun traceur avant consentement.
- Formulaire : honeypot + service managé (anti-spam).
- CI : audit des dépendances + scan de secrets (gitleaks). Aucun secret dans le code.

## Documentation

- [docs/nouveau-client.md](docs/nouveau-client.md) — lancer un site client pas à pas.
- [docs/checklist-recette.md](docs/checklist-recette.md) — contrôle avant mise en ligne.
- [docs/deploiement.md](docs/deploiement.md) — options d'hébergement et déploiement.

## Feuille de route

- ✅ **Lot 1** — structure monorepo, starter, outillage/CI, docs.
- ⏳ **Lot 2** — bibliothèque de composants (`packages/ui`).
- ⏳ **Lot 3** — démos prospects (`apps/demos`).
