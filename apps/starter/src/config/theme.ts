/**
 * ============================================================================
 *  CHARTE GRAPHIQUE DU CLIENT — fichier unique à modifier
 * ============================================================================
 *
 *  Change les couleurs / polices / arrondis ci-dessous et TOUT le site suit.
 *  Ces valeurs sont converties en variables CSS et injectées dans le <head>
 *  par `BaseLayout.astro`, puis consommées par le preset Tailwind partagé
 *  (`@byu/config-tailwind`).
 *
 *  Couleurs : au format hexadécimal (#rrggbb). Elles sont converties en canaux
 *  "R G B" pour permettre les modificateurs d'opacité Tailwind (ex. bg-primary/50).
 * ============================================================================
 */

export const theme = {
  colors: {
    /** Couleur principale (boutons, liens, accents forts). */
    primary: '#2563eb',
    /** Couleur du texte posé SUR `primary` (doit contraster). */
    primaryContrast: '#ffffff',
    /** Couleur secondaire (éléments d'appui). */
    secondary: '#0f766e',
    /** Couleur d'accent (badges, survols). */
    accent: '#f59e0b',
    /** Fond général de la page. */
    background: '#ffffff',
    /** Fond des cartes / sections surélevées. */
    surface: '#f8fafc',
    /** Couleur du texte courant. */
    foreground: '#0f172a',
    /** Texte secondaire / discret. */
    muted: '#475569',
    /** Bordures et séparateurs. */
    border: '#e2e8f0',
  },

  fonts: {
    /** Police du texte courant. */
    sans: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    /** Police des titres. */
    heading: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },

  radius: {
    sm: '0.25rem',
    DEFAULT: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
  },

  /** Largeur maximale du contenu centré. */
  contentWidth: '72rem',
} as const;

export type Theme = typeof theme;

/** Convertit un hex #rrggbb en canaux "R G B" (ex. "#2563eb" -> "37 99 235"). */
function hexToRgbChannels(hex: string): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

/**
 * Génère le bloc CSS `:root { ... }` à injecter dans le <head>.
 * C'est le pont entre `theme.ts` (source unique) et les classes Tailwind.
 */
export function themeToCssVars(): string {
  const c = theme.colors;
  const lines = [
    `--color-primary: ${hexToRgbChannels(c.primary)};`,
    `--color-primary-contrast: ${hexToRgbChannels(c.primaryContrast)};`,
    `--color-secondary: ${hexToRgbChannels(c.secondary)};`,
    `--color-accent: ${hexToRgbChannels(c.accent)};`,
    `--color-background: ${hexToRgbChannels(c.background)};`,
    `--color-surface: ${hexToRgbChannels(c.surface)};`,
    `--color-foreground: ${hexToRgbChannels(c.foreground)};`,
    `--color-muted: ${hexToRgbChannels(c.muted)};`,
    `--color-border: ${hexToRgbChannels(c.border)};`,
    `--font-sans: ${theme.fonts.sans};`,
    `--font-heading: ${theme.fonts.heading};`,
    `--radius-sm: ${theme.radius.sm};`,
    `--radius: ${theme.radius.DEFAULT};`,
    `--radius-lg: ${theme.radius.lg};`,
    `--radius-xl: ${theme.radius.xl};`,
    `--radius-2xl: ${theme.radius['2xl']};`,
    `--content-width: ${theme.contentWidth};`,
  ];
  return `:root{${lines.join('')}}`;
}
