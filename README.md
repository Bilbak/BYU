# BYU — Site Internet

Site marketing et portail client **indépendant** de l'application BYU (Expo / Next admin).
Partage la même base Supabase pour : auth, profiles, projects, reviews.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 3
- Supabase (SSR + client) — mêmes credentials que l'app mobile

## Démarrer

```bash
cd site-internet
npm install
npm run dev
# http://localhost:3100
```

## Structure

```
src/
  app/          — routes (App Router)
  components/   — composants partagés
  lib/          — supabase client/server, utils, constants
  types/        — types partagés (dupliqués de byu-app/src/types/db.ts)
```

## Déploiement

Compatible Vercel. Définir les 2 variables d'env :
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
