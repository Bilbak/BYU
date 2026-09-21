# Déploiement

Le starter produit un site **statique** (`dist/`), déployable sur n'importe quel hébergeur de
fichiers statiques. Deux options recommandées, gratuites/peu coûteuses et compatibles avec le
fichier `public/_headers`.

## Build

```bash
pnpm --filter @byu/starter build   # dans le monorepo
# ou, dans un projet client autonome :
pnpm build                         # génère dist/
```

## Option A — Cloudflare Pages (recommandé)

1. Connecter le dépôt Git du client à Cloudflare Pages.
2. Réglages de build :
   - Build command : `pnpm build`
   - Output directory : `dist`
3. Variables d'environnement : `PUBLIC_SITE_URL`, `PUBLIC_CONTACT_FORM_ENDPOINT`, `PUBLIC_ANALYTICS_DOMAIN`.
4. Les en-têtes de `public/_headers` sont appliqués automatiquement.

## Option B — Netlify

1. Connecter le dépôt.
2. Réglages :
   - Build command : `pnpm build`
   - Publish directory : `dist`
3. Variables d'environnement identiques.
4. `public/_headers` est pris en charge nativement. (Alternative : Netlify Forms pour le formulaire.)

## En-têtes de sécurité

Le fichier `apps/starter/public/_headers` applique :

- `Content-Security-Policy` (à adapter si vous ajoutez des services tiers — voir ci-dessous)
- `Strict-Transport-Security` (HSTS)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`

### Adapter la CSP

La CSP par défaut autorise :

- l'analytics **Plausible** (`script-src`/`connect-src` → `https://plausible.io`) ;
- l'envoi du formulaire vers **Formspree** (`form-action` → `https://formspree.io`).

Si vous changez de service (autre analytics, autre formulaire, Google Maps, polices externes…),
mettez à jour les directives correspondantes dans `public/_headers`. Vérifiez ensuite la console du
navigateur (aucune violation CSP) puis testez sur un scanner d'en-têtes.

## Après mise en ligne

- Renseigner l'hébergeur dans les **mentions légales**.
- Vérifier le sitemap : `https://<domaine>/sitemap-index.xml`.
- Soumettre le site à la Search Console.
- Dérouler [`checklist-recette.md`](checklist-recette.md).
