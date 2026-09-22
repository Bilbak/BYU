# 🔖 Reprise du projet BYU — état & étapes suivantes

> Document de passation. Ouvre-le en premier quand tu relances Claude Code.
> Dernière mise à jour : **2026-09-22**.

---

## 🎯 En une phrase

La **base réutilisable BYU** (monorepo : starter de site vitrine + 2 templates de démo + outillage/CI + docs)
est **codée, testée et commitée en local**. Il ne reste plus qu'à **pousser sur GitHub + ouvrir la PR** —
seul blocage : la **permission d'écriture du token GitHub**.

---

## ✅ Ce qui est FAIT

### Lot 1 — Fondations (`apps/starter`)
- Monorepo **pnpm + Turborepo**, TypeScript strict, ESLint + Prettier.
- Starter **Astro + Tailwind** : 7 pages (accueil, services, à-propos, contact, mentions légales,
  confidentialité, 404).
- 🎨 **Charte dans un seul fichier** : `apps/starter/src/config/theme.ts`.
- 📝 **Contenu séparé du code** : `apps/starter/src/config/site.ts`.
- 🔍 SEO : meta, Open Graph, sitemap, robots.txt dynamique, JSON-LD **LocalBusiness**.
- 🍪 Bandeau cookies **RGPD** (aucun traceur avant consentement).
- 📨 Formulaire contact (service managé, ex. Formspree) + honeypot anti-spam.
- 🛡️ En-têtes de sécurité `apps/starter/public/_headers` (CSP stricte, HSTS, X-Frame-Options,
  Referrer-Policy, Permissions-Policy).
- ♿ Accessibilité (skip link, focus visible, `prefers-reduced-motion`, labels, sémantique).
- ⚙️ CI GitHub Actions (lint · typecheck · build · `pnpm audit` · **gitleaks**), Dependabot, template de PR.
- 🛠️ Script `pnpm new-client <nom>` → génère un site client **autonome hors du dépôt**.
- 📚 Docs : `README.md`, `docs/nouveau-client.md`, `docs/checklist-recette.md`, `docs/deploiement.md`.

### Templates de démo (`apps/demos`)
Deux styles volontairement **opposés** (pour montrer l'étendue et rester loin d'un style unique) :

| Template | Cible | Style | Aperçu en ligne |
|---|---|---|---|
| 🧱 **Artisan / BTP** (*Atelier Lefèvre*) | maçon, bâtiment, artisans | industriel, orange chantier + anthracite, titres capitales | https://claude.ai/code/artifact/2e812da6-f73d-473e-a656-ee6c3e992fe8 |
| 📈 **Cabinet de conseil** (*Meridian Conseil*) | cabinets, libéral, B2B | éditorial premium, bleu nuit + accent taupe, titres serif | https://claude.ai/code/artifact/e53212e7-9110-464a-b15e-67312f6e293c |

Contenus et marques **fictifs**. Build / lint / typecheck : **tous verts**.

---

## ⛔ Ce qui BLOQUE (à faire par toi)

### 1. Permission d'écriture du token GitHub
Testé : le token **lit** mais **n'écrit pas** (`403 Resource not accessible`).
Sur la page du *fine-grained token* (GitHub → Settings → Developer settings → Fine-grained tokens) :

1. **Repository access** → inclure **`Bilbak/BYU`** (pas seulement « public read-only »).
2. **Permissions** → passer en **Read and write** :
   - **Contents** → *Read and write*
   - **Workflows** → *Read and write* ⚠️ (obligatoire : les commits ajoutent `.github/workflows/ci.yml`)
   - **Pull requests** → *Read and write*
3. ⚠️ **Descendre en bas de page et cliquer `Update token`** — sinon rien n'est appliqué.

> 🔐 Le token a été partagé en clair dans la conversation → **à révoquer/régénérer** une fois le push fait.

### 2. `/design-login` (bon compte Claude)
Reconnecte-toi au **compte qui possède le projet design `BYU Site`**, puis lance `/design-login`.
→ Permet à Claude de lire ton `BYU Site.html` et de **confirmer que les templates ne ressemblent pas au tien**.
- Projet design : `https://claude.ai/design/p/3b6b3362-2d20-445c-a846-8de79cf63b2a?file=BYU+Site.html`

---

## ▶️ Quand tu relances Claude — dis simplement :

- **« c'est bon pour le token »** → Claude pousse la branche `setup/initial-structure` + ouvre la PR.
- **« j'ai lancé /design-login »** → Claude lit ta maquette et vérifie la divergence des templates.

---

## 💻 Lancer le projet en local

```bash
corepack enable                     # active pnpm (livré avec Node ≥ 20)
pnpm install

pnpm --filter @byu/starter dev      # le starter        → http://localhost:4321
pnpm --filter @byu/demos dev        # les templates     → / , /artisan , /cabinet

# Qualité
pnpm lint
pnpm typecheck
pnpm build

# Générer un site client (hors dépôt)
pnpm new-client cabinet-durand
```

---

## 🌿 État Git (au 2026-09-22)

- **Branche courante** : `setup/initial-structure` (arbre propre, rien en attente).
- **Remote** : `origin → https://github.com/Bilbak/BYU.git`.
- `main` distant contient un **ancien projet Next.js** — tu as validé qu'il sera **remplacé**.
  La branche est déjà rebasée sur `main` (merge stratégie « ours ») → **merge propre garanti**, sans conflit.
- **Commits en attente de push** (du plus récent au plus ancien) :

```
ef7259c feat(demos): add artisan/BTP and consulting demo templates with gallery
20f8622 merge: base branch on existing main to supersede legacy project
b3f7bf1 docs: add README and guides (nouveau-client, checklist-recette, deploiement)
2c1a13f feat(scripts): add new-client generator for standalone client sites
54afa72 ci: add GitHub Actions (lint/typecheck/build/audit/gitleaks), Dependabot and PR template
4ab4d8f feat(starter): add layout, header/footer, RGPD cookie banner and accessible contact form
391bf80 feat(starter): scaffold Astro starter with theme system, pages, SEO, robots & sitemap
5db4e87 chore(config): add shared Tailwind, ESLint and TSConfig presets
70d4ab6 chore: initialize pnpm + Turborepo monorepo
```

---

## 🗺️ Reste à faire (feuille de route)

- [ ] **Pousser branche + ouvrir la PR** (dès token OK).
- [ ] **`/design-login`** → vérifier la divergence vs `BYU Site.html`.
- [ ] **Lot 2 — bibliothèque de composants** `packages/ui` (hero, services, témoignages, tarifs, FAQ,
      galerie, équipe, CTA, contact, header/footer — 2-3 variantes chacun, documentés).
- [ ] (option) **3ᵉ template** (ex. restaurant / commerce de proximité).
- [ ] Affiner couleurs / sections des templates existants selon tes retours.

---

## 🧭 Arborescence actuelle

```
BYU/
├─ apps/
│  ├─ starter/          # base clonée pour chaque client (Astro)
│  └─ demos/            # 2 templates de démo (artisan, cabinet) + galerie
├─ packages/
│  ├─ config-tailwind/  # preset Tailwind (tokens ↔ theme.ts)
│  ├─ config-eslint/    # config ESLint partagée
│  └─ config-tsconfig/  # tsconfig strict partagé
├─ scripts/new-client.mjs
├─ docs/                # nouveau-client, checklist-recette, deploiement
├─ .github/             # CI + Dependabot + template PR
└─ REPRISE-PROJET.md    # ← ce fichier
```
