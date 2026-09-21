# Lancer un nouveau site client

Procédure pas à pas, du starter à la mise en ligne.

## 1. Générer le projet

```bash
pnpm new-client cabinet-durand
# ou en précisant le dossier cible :
pnpm new-client cabinet-durand ~/clients/cabinet-durand
```

Par défaut le projet est créé dans `../cabinet-durand` (hors du dépôt BYU). Il est **autonome** :
les configs partagées sont inlinées, il ne dépend plus du monorepo.

```bash
cd ../cabinet-durand
cp .env.example .env
pnpm install
pnpm dev            # http://localhost:4321
```

## 2. Appliquer la charte du client

Éditer **`src/config/theme.ts`** — un seul fichier :

- `colors` : couleur principale, secondaire, accent, fonds, texte, bordures.
- `fonts` : police du texte et des titres.
- `radius` : arrondis.

> Astuce : partir des couleurs de la charte/logo du client. Vérifier les contrastes (voir la
> checklist de recette).

## 3. Renseigner le contenu

Éditer **`src/config/site.ts`** :

- `name`, `tagline`, `description` (SEO par défaut).
- `contact` (e-mail, téléphone, adresse, horaires) → alimente aussi les données structurées LocalBusiness.
- `nav` / `legalNav` (menus).
- `social` (liens réseaux, laisser vide pour masquer).
- `businessType` (ex. `LocalBusiness`, `ProfessionalService`).

Puis adapter le texte des pages dans `src/pages/`.

## 4. Configurer le formulaire de contact

1. Créer un formulaire sur un service managé (ex. Formspree) et récupérer l'endpoint.
2. Le renseigner dans `.env` :
   ```
   PUBLIC_CONTACT_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx
   ```
3. Vérifier l'envoi en local (le bouton s'active une fois l'endpoint configuré).

## 5. SEO & médias

- Remplacer `public/favicon.svg` par le favicon du client.
- Remplacer `public/og-image.svg` par une vraie image de partage (idéalement `1200×630` en JPG/PNG,
  puis mettre à jour la valeur par défaut dans `src/components/Seo.astro`).
- Renseigner `PUBLIC_SITE_URL` dans `.env` (URL finale) pour le sitemap et l'Open Graph.

## 6. Mentions légales & confidentialité

Compléter `src/pages/mentions-legales.astro` et `src/pages/confidentialite.astro` avec les
informations réelles du client (éditeur, hébergeur, durées de conservation…).

## 7. Recette

Dérouler [`checklist-recette.md`](checklist-recette.md) avant toute mise en ligne.

## 8. Déploiement

Voir [`deploiement.md`](deploiement.md).
