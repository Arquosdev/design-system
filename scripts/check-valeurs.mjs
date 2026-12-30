// JAMAIS UNE VALEUR DE DESIGN EN DUR (CLAUDE.md, règles 3 et 4) : ni `z-50`, ni
// `duration-200`, ni `h-[36px]`, ni la palette brute. Toujours un jeton.
//
// Lit TOUT ce qui compose un composant : `.web.tsx`, `.native.tsx`, et les briques de
// `components/_lib`. Refuse :
//  - un empilement en dur : `z-10`, `z-[60]` (web), `zIndex: 10` (natif) → `z-(--arq-layer-…)`,
//    `layers.…` ;
//  - une durée en dur : `duration-200`, `duration-[150ms]`, `delay-…` → `duration-(--arq-duration-…)` ;
//  - une cote en pixels entre crochets : `h-[36px]`, `-mb-[2px]` → le jeton, ou une composition
//    de jetons (`calc(var(--spacing-sm)+var(--spacing-xxs))`) ;
//  - la palette brute : `bg-blue-50` (web), `palette.blue[600]` (natif comme web).
//
// Une valeur qui n'a pas de jeton et n'en mérite pas (le grain d'un dessin, une largeur de
// colonne mesurée) se déclare : « valeur-en-dur-ok: <raison> » en commentaire, sur sa ligne
// ou l'une des deux d'avant. Une échappatoire qui demande une phrase reste rare.
//
// Usage : node scripts/check-valeurs.mjs [dossier…] (défaut : components)

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dossiers = process.argv.slice(2).length ? process.argv.slice(2) : ['components'];
const fichiers = [];
const parcourir = (d) => {
  for (const n of readdirSync(d)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (/\.(tsx|ts)$/.test(n) && !/\.(logic\.test|logic|d)\.ts$/.test(n)) fichiers.push(p);
  }
};
for (const d of dossiers) parcourir(d);

const REGLES = [
  { motif: /(?<![\w-])-?z-(\d+|\[\d+\])(?![\w-])/g, raison: 'empilement en dur (prendre z-(--arq-layer-…))' },
  { motif: /\bzIndex:\s*\d+/g, raison: 'empilement en dur (prendre layers.…)' },
  { motif: /(?<![\w-])(duration|delay)-(\d+|\[[\d.]+m?s\])(?![\w-])/g, raison: 'durée en dur (prendre duration-(--arq-duration-…))' },
  { motif: /(?<![\w])[a-z][\w:-]*-\[-?[\d.]+px\]/g, raison: 'cote en pixels (prendre le jeton, ou composer des jetons)' },
  { motif: /\b(?:bg|text|border|ring|fill|stroke)-(?:blue|indigo|purple|pink|red|orange|amber|lime|green|teal|grey)-\d{2,3}\b/g, raison: 'palette brute (prendre un jeton de colors)' },
  { motif: /\bpalette\.\w+\[\d+\]/g, raison: 'palette brute (prendre un jeton de colors)' },
];

const DEROGATION = 'valeur-en-dur-ok:';
const fautes = [];
for (const f of fichiers) {
  const source = readFileSync(f, 'utf8');
  const lignes = source.split('\n');
  // Un commentaire raconte, il ne dessine pas : il est blanchi avant la lecture, lignes gardées.
  const blanchi = (t) => t.replace(/[^\n]/g, ' ');
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, blanchi)
    .replace(/(^|[\s;{(,])\/\/[^\n]*/g, (m, avant) => avant + blanchi(m.slice(avant.length)))
    .split('\n');
  code.forEach((l, i) => {
    if (lignes.slice(Math.max(0, i - 2), i + 1).some((x) => x.includes(DEROGATION))) return;
    for (const { motif, raison } of REGLES) {
      for (const m of l.matchAll(motif)) fautes.push(`${relative(process.cwd(), f)}:${i + 1} · ${m[0]} · ${raison}`);
    }
  });
}

if (fautes.length) {
  console.error(`✗ ${fautes.length} valeur(s) de design en dur :\n  ${fautes.join('\n  ')}`);
  console.error(`\n  Prendre le jeton. Sans jeton qui convienne, écrire « ${DEROGATION} <raison> »\n  en commentaire sur la ligne ou l'une des deux d'avant.`);
  process.exit(1);
}
console.log(`✓ valeurs : ${fichiers.length} fichiers lus (web, natif, _lib), aucune valeur de design en dur`);
