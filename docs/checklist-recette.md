# Checklist de recette (avant mise en ligne)

À dérouler pour chaque site client avant la mise en production.

## Contenu & liens

- [ ] Tous les textes réels (plus aucun placeholder / lorem).
- [ ] Coordonnées correctes (e-mail, téléphone, adresse) dans `site.ts`.
- [ ] Tous les liens de navigation fonctionnent (aucun 404 interne).
- [ ] Liens externes en `rel="noopener"` et ouverture cohérente.
- [ ] Page 404 personnalisée fonctionnelle.

## Responsive

- [ ] Mobile (≈375px), tablette (≈768px), desktop (≥1280px) : mise en page correcte.
- [ ] Menu mobile : ouverture/fermeture, navigation clavier.
- [ ] Aucune coupure de texte ni débordement horizontal.

## Formulaires

- [ ] Endpoint de contact configuré (`PUBLIC_CONTACT_FORM_ENDPOINT`).
- [ ] Envoi testé de bout en bout (réception e-mail).
- [ ] Champs requis + messages d'erreur clairs.
- [ ] Honeypot présent ; anti-spam du service actif.
- [ ] Case de consentement RGPD présente.

## Accessibilité

- [ ] Contrastes suffisants (AA : 4.5:1 texte courant, 3:1 grands titres).
- [ ] Tous les champs ont un `<label>` associé.
- [ ] Navigation entièrement au clavier + focus visible.
- [ ] Images avec `alt` pertinent (vide si décoratif).
- [ ] Structure de titres logique (un seul `h1` par page).
- [ ] `lang` correct sur `<html>`.

## Performances

- [ ] Lighthouse ≥ 90 (Performance, Accessibilité, Bonnes pratiques, SEO) sur mobile.
- [ ] Images optimisées (dimensions adaptées, formats modernes).
- [ ] Aucun JS inutile chargé.

## SEO

- [ ] `title` et `meta description` uniques et pertinents par page.
- [ ] Open Graph + image de partage OK (test via un validateur).
- [ ] `sitemap-index.xml` généré et accessible.
- [ ] `robots.txt` correct et pointant vers le sitemap.
- [ ] Données structurées LocalBusiness valides (Rich Results Test).
- [ ] `PUBLIC_SITE_URL` = URL de production.

## Sécurité

- [ ] En-têtes présents en production (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) — vérifier avec les DevTools ou un scanner.
- [ ] HTTPS forcé (redirection http → https).
- [ ] Aucun secret dans le dépôt ; `.env` non commité.
- [ ] CI verte (lint, typecheck, build, audit, gitleaks).
- [ ] CSP adaptée si services tiers ajoutés (analytics, formulaire, cartes…).

## RGPD

- [ ] Bandeau cookies présent ; aucun traceur avant consentement.
- [ ] Refus effectif (aucun script analytics chargé après « Refuser »).
- [ ] Page confidentialité complète et à jour.
- [ ] Mentions légales complètes (éditeur, hébergeur).
