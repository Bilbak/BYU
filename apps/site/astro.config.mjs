import { defineConfig } from 'astro/config';

// Site vitrine de l'agence BYU (identité propre, sans Tailwind : styles maison
// dans public/site/styles.css, moteur de scroll dans public/site/scroll.js).
// https://astro.build/config
export default defineConfig({
  site: 'https://byu.fr',
  vite: {
    // WSL2 ne propage pas les événements de fichiers sur /mnt/c : le polling
    // force la détection des changements pour que le HMR fonctionne en dev.
    server: { watch: { usePolling: true, interval: 300 } },
  },
});
