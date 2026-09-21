/**
 * Config ESLint partagée BYU (flat config, ESLint 9).
 * TypeScript recommandé + règles Astro. À étendre dans chaque app via `eslint.config.js`.
 */
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    ignores: ['dist/**', '.astro/**', 'node_modules/**', '.turbo/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Fichiers exécutés côté Node (config, scripts) : variables globales Node.
    files: ['**/*.config.{js,mjs,cjs,ts}', '**/*.cjs', 'scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
];
