# BYU : plateforme de commande de projets digitaux

Une plateforme web complète qui relie des **clients** à des **développeurs freelances**. Le client configure son projet à partir d'un catalogue (site, e-commerce, application mobile, outil IA…), voit son devis calculé en direct et paie en ligne. L'équipe valide et répartit les missions, les développeurs livrent, puis sont payés automatiquement.

![Next.js](https://img.shields.io/badge/Next.js%2015-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React%2019-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)

## Fonctionnalités

**Site vitrine**
- Hero 3D en WebGL (Three.js), animations GSAP et Framer Motion, défilement fluide (Lenis)
- Pages services, fonctionnement, développeurs, FAQ, contact, à propos et mentions légales

**Espace client**
- Inscription et connexion (Supabase Auth), routes protégées par middleware
- Configurateur de projet : offres, niveaux et options, avec un **prix recalculé côté serveur** (le client ne fixe jamais le prix)
- Paiement par **Stripe Checkout** et suivi du projet

**Back-office admin**
- Tableau de bord, chiffrage des projets sur mesure, gestion des utilisateurs

**Espace développeur**
- Missions attribuées, livraison et validation
- Versements automatiques avec **Stripe Connect**

**Infrastructure**
- PostgreSQL (Supabase) : 9 tables protégées par **Row Level Security**
- Webhook Stripe avec vérification de signature
- Emails transactionnels avec Resend

## Structure

```
src/
├── app/            # Routes (App Router) : vitrine, compte, commander, projets, admin, dev, api/stripe/webhook
├── components/     # canvas (WebGL), layout, sections
├── lib/            # catalogue, Stripe, emails, versements, clients Supabase
└── types/          # Types de la base de données
supabase/schema.sql # Schéma, politiques RLS
```

## Lancer le projet

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase, Stripe et Resend
# Exécuter supabase/schema.sql dans l'éditeur SQL de Supabase
npm run dev                  # http://localhost:3100
```

Les secrets restent dans `.env.local`, qui est ignoré par git. Seul le modèle `.env.example` est versionné.
