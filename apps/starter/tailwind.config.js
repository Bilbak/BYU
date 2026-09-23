import byuPreset from '@byu/config-tailwind';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [byuPreset],
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
};
