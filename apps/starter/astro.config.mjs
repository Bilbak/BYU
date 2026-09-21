import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const { PUBLIC_SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

// URL canonique du site : indispensable pour le sitemap et les URLs absolues (Open Graph).
const site = PUBLIC_SITE_URL || 'https://www.exemple-client.fr';

// https://astro.build/config
export default defineConfig({
  site,
  integrations: [
    tailwind({
      // On garde le contrôle des styles de base dans src/styles/global.css.
      applyBaseStyles: false,
    }),
    sitemap(),
  ],
  build: {
    // Génère des URLs propres sans extension .html.
    format: 'directory',
  },
});
