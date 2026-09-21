# @byu/starter

Base clonée pour chaque nouveau site client (Astro + Tailwind + TypeScript).

## Personnaliser un client

1. **Charte graphique** → `src/config/theme.ts` (couleurs, polices, arrondis). Un seul fichier.
2. **Infos & contenu** → `src/config/site.ts` (nom, coordonnées, navigation, LocalBusiness).
3. **Variables d'env** → copier `.env.example` en `.env` et remplir.
4. **Pages** → `src/pages/` (accueil, services, à propos, contact, mentions légales, confidentialité, 404).

## Commandes

```bash
pnpm --filter @byu/starter dev        # serveur de dev
pnpm --filter @byu/starter build      # build de production (dist/)
pnpm --filter @byu/starter preview    # prévisualiser le build
pnpm --filter @byu/starter typecheck  # astro check
pnpm --filter @byu/starter lint       # eslint
```

## Sécurité & conformité

- En-têtes de sécurité : `public/_headers` (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy).
- Bandeau cookies RGPD : aucun traceur avant consentement (`src/components/CookieBanner.astro`).
- Formulaire : honeypot + service managé (anti-spam / rate limiting côté service).

Voir `docs/` à la racine pour la procédure complète.
