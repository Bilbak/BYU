#!/usr/bin/env node
/**
 * Crée un nouveau projet client à partir de apps/starter.
 *
 *   pnpm new-client <nom-du-client> [dossier-cible]
 *
 * Le projet généré est AUTONOME (il ne dépend plus du monorepo) : les configs
 * partagées (Tailwind, TSConfig, ESLint) sont inlinées dans le projet client.
 * Par défaut, le client est créé à côté du dépôt (../<nom-du-client>) afin de
 * ne PAS stocker de sites clients dans ce dépôt.
 */
import {
  existsSync,
  readdirSync,
  mkdirSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
  statSync,
} from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const starterDir = join(repoRoot, 'apps', 'starter');

const SKIP = new Set(['node_modules', 'dist', '.astro', '.turbo', '.env']);

function fail(msg) {
  console.error(`\n❌ ${msg}\n`);
  process.exit(1);
}

// --- Arguments --------------------------------------------------------------
const name = process.argv[2];
const targetArg = process.argv[3];

if (!name) fail('Usage : pnpm new-client <nom-du-client> [dossier-cible]');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
  fail(`Nom invalide : "${name}". Utilise du kebab-case (ex. cabinet-durand).`);
}

const destDir = targetArg ? resolve(targetArg) : resolve(repoRoot, '..', name);
if (existsSync(destDir) && readdirSync(destDir).length > 0) {
  fail(`Le dossier cible existe déjà et n'est pas vide : ${destDir}`);
}

// --- Copie récursive du starter --------------------------------------------
function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src)) {
    if (SKIP.has(entry)) continue;
    const s = join(src, entry);
    const d = join(dst, entry);
    if (statSync(s).isDirectory()) copyDir(s, d);
    else copyFileSync(s, d);
  }
}

console.log(`\n📦 Création du projet client "${name}"`);
console.log(`   Source : ${starterDir}`);
console.log(`   Cible  : ${destDir}\n`);
copyDir(starterDir, destDir);

// --- package.json autonome --------------------------------------------------
const pkgPath = join(destDir, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
pkg.name = name;
delete pkg.devDependencies['@byu/config-eslint'];
delete pkg.devDependencies['@byu/config-tailwind'];
delete pkg.devDependencies['@byu/config-tsconfig'];
pkg.devDependencies['@eslint/js'] = '^9.10.0';
pkg.devDependencies['eslint-plugin-astro'] = '^1.2.4';
pkg.devDependencies['typescript-eslint'] = '^8.5.0';
pkg.packageManager = 'pnpm@12.5.1';
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// --- Inline du preset Tailwind ---------------------------------------------
const preset = readFileSync(join(repoRoot, 'packages', 'config-tailwind', 'preset.js'), 'utf8');
writeFileSync(join(destDir, 'tailwind.preset.js'), preset);
writeFileSync(
  join(destDir, 'tailwind.config.js'),
  `import byuPreset from './tailwind.preset.js';\n\n/** @type {import('tailwindcss').Config} */\nexport default {\n  presets: [byuPreset],\n  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],\n};\n`
);

// --- Inline de la config ESLint --------------------------------------------
const eslint = readFileSync(join(repoRoot, 'packages', 'config-eslint', 'index.js'), 'utf8');
writeFileSync(join(destDir, 'eslint.config.js'), eslint);

// --- tsconfig autonome ------------------------------------------------------
const base = JSON.parse(
  readFileSync(join(repoRoot, 'packages', 'config-tsconfig', 'base.json'), 'utf8')
);
const tsconfig = {
  extends: 'astro/tsconfigs/strict',
  include: ['.astro/types.d.ts', '**/*'],
  exclude: ['dist'],
  compilerOptions: {
    ...base.compilerOptions,
    baseUrl: '.',
    paths: {
      '@config/*': ['src/config/*'],
      '@layouts/*': ['src/layouts/*'],
      '@components/*': ['src/components/*'],
    },
  },
};
writeFileSync(join(destDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');

// --- Dépôt git indépendant --------------------------------------------------
try {
  execSync('git init -b main', { cwd: destDir, stdio: 'ignore' });
} catch {
  /* git absent : on ignore */
}

console.log('✅ Projet client créé.\n');
console.log('Étapes suivantes :');
console.log(`  cd ${destDir}`);
console.log('  cp .env.example .env   # puis remplir les valeurs');
console.log('  pnpm install');
console.log('  pnpm dev\n');
console.log('Personnalisation : src/config/theme.ts (charte) et src/config/site.ts (contenu).\n');
