/**
 * Générateur de charte par démo. Chaque template fournit son propre objet `DemoTheme`,
 * converti en variables CSS et injecté par `DemoLayout`. Même principe que le starter :
 * la charte d'un site tient dans un seul objet.
 */
export interface DemoTheme {
  primary: string;
  primaryContrast: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  fontSans: string;
  fontHeading: string;
  radius: string;
}

function ch(hex: string): string {
  const c = hex.replace('#', '').trim();
  const f =
    c.length === 3
      ? c
          .split('')
          .map((x) => x + x)
          .join('')
      : c;
  return `${parseInt(f.slice(0, 2), 16)} ${parseInt(f.slice(2, 4), 16)} ${parseInt(f.slice(4, 6), 16)}`;
}

export function themeVars(t: DemoTheme): string {
  return `:root{--color-primary:${ch(t.primary)};--color-primary-contrast:${ch(
    t.primaryContrast
  )};--color-secondary:${ch(t.secondary)};--color-accent:${ch(t.accent)};--color-background:${ch(
    t.background
  )};--color-surface:${ch(t.surface)};--color-foreground:${ch(t.foreground)};--color-muted:${ch(
    t.muted
  )};--color-border:${ch(t.border)};--font-sans:${t.fontSans};--font-heading:${t.fontHeading};--radius-sm:calc(${
    t.radius
  } / 2);--radius:${t.radius};--radius-lg:calc(${t.radius} * 1.5);--radius-xl:calc(${
    t.radius
  } * 2);--radius-2xl:calc(${t.radius} * 3);--content-width:75rem;}`;
}
