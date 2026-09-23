/**
 * Preset Tailwind partagé BYU.
 *
 * Les couleurs, polices, arrondis et espacements pointent vers des variables CSS
 * (`--color-*`, `--font-*`, `--radius-*`). Ces variables sont générées à partir de
 * `src/config/theme.ts` dans chaque site et injectées dans le <head> par BaseLayout.
 *
 * Conséquence : changer la charte d'un client = modifier UNIQUEMENT `theme.ts`.
 *
 * Les couleurs utilisent la syntaxe `rgb(var(--x) / <alpha-value>)` : les variables
 * stockent donc des canaux "R G B" (ex. "37 99 235"), ce qui permet les modificateurs
 * d'opacité Tailwind (ex. `bg-primary/50`).
 */

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--color-primary) / <alpha-value>)',
        'primary-contrast': 'rgb(var(--color-primary-contrast) / <alpha-value>)',
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        foreground: 'rgb(var(--color-foreground) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        heading: 'var(--font-heading)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'var(--radius-sm)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
      },
      maxWidth: {
        content: 'var(--content-width)',
      },
    },
  },
};
