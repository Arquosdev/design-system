// UNE ICÔNE EST EN DEUX TONS, UN SIGNE EST AU TRAIT, ET C'EST LA PIÈCE `Icon` QUI EN DÉCIDE
// (Louis, 30/12/2026, ticket 1246t8zbzhp). Aucun écran n'écrit une graisse de Phosphor.
//
// Dans les dossiers donnés, refuse :
//  - une graisse de Phosphor écrite à la main : `weight="bold"`, `weight={plein ? 'fill' : 'regular'}` ;
//  - un dessin importé de Phosphor hors de `components/icon/`, qui échapperait à la règle ;
//  - un trait réglé à la main sur une `<Icon>` (`strokeWidth`) ;
//  - `weight="active"` (plein) sur un rôle qui n'est pas un ÉTAT ni une commande de lecture
//    (`PLEINS`) : une poubelle, un appareil photo sont des objets, donc en deux tons. Une graisse
//    CALCULÉE (`focused ? 'active' : 'default'`) dit une sélection : elle passe. Un rôle calculé
//    aussi : il ne se lit pas ici. Un signe `active` passe : `glyphWeight` le rend épais.
// Dans le vocabulaire (`src/icons.ts`), refuse :
//  - un signe oublié dans `LINE_ICONS` : un dessin de la famille des flèches, chevrons, points… ;
//  - un nom de `LINE_ICONS` qui ne sert plus à aucun rôle ;
//  - un signe que `glyphWeight` rendrait en deux tons, ou plein.
//
// Usage : node scripts/check-icones.mjs <dossier>... (défaut : components stories)

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { LINE_ICONS, glyphWeight, iconSize, iconWeight, icons } from '../src/icons.ts';

/** Les rôles qu'on peut remplir : l'icône y EST la chose, un état ou une commande de lecture. */
const PLEINS = new Set([
  'compliant', 'warning', 'blocking', 'discrepancy', 'info', 'notApplicable', 'offline', 'sync', 'syncPaused',
  'partial', 'pending', 'photoUnavailable', 'rating',
  'stop', 'play', 'pause', 'dictate', 'send', 'flash',
  // Des points pleins, sans graisse.
  'aiAssist',
]);

/**
 * Les familles de Phosphor sans surface à remplir. Écrites ICI, à part de `LINE_ICONS` : un garde
 * qui relirait la liste qu'il contrôle ne verrait pas ce qu'on en retire.
 */
const FAMILLES_DE_SIGNES = /^(Arrow|Caret|Plus$|Minus$|X$|Check$|Checks$|Dots|List|MagnifyingGlass|Text|Hash|Percent|Link|Paperclip|Trend|Waveform|Quotes|Faders|Sliders|Repeat|Columns|Rows|Split|Option|Code|Translate|ClockCounterClockwise|Power|Currency|Path|Download|Upload|Export$|SignIn|SignOut|Spinner|CircleNotch|Circle$|Equals|Asterisk|Divide)/;

const dessins = new Set(Object.values(icons));
const signes = new Set(LINE_ICONS);

const GRAISSES = /(['"`])(thin|light|regular|bold|fill|duotone)\1/;

const dossiers = process.argv.slice(2).length ? process.argv.slice(2) : ['components', 'stories'];
const fichiers = [];
const parcourir = (d) => {
  for (const n of readdirSync(d)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (/\.(tsx|jsx)$/.test(n)) fichiers.push(p);
  }
};
for (const d of dossiers) parcourir(d);

const fautes = [];
const blanchi = (t) => t.replace(/[^\n]/g, ' ');

/** La fin d'une balise ouvrante : le `>` hors de toute accolade et de toute chaîne. */
function finDeBalise(code, debut) {
  let accolades = 0; let guillemet = '';
  for (let i = debut; i < code.length; i += 1) {
    const c = code[i];
    if (guillemet) { if (c === guillemet) guillemet = ''; continue; }
    if (c === '"' || c === "'" || c === '`') guillemet = c;
    else if (c === '{') accolades += 1;
    else if (c === '}') accolades -= 1;
    else if (c === '>' && accolades === 0) return i;
  }
  return code.length;
}

/** La valeur d'un attribut : entre guillemets, ou l'expression entre accolades. */
function attribut(balise, nom) {
  const m = new RegExp(`\\s${nom}=`).exec(balise);
  if (!m) return null;
  const d = m.index + m[0].length;
  if (balise[d] !== '{') return balise.slice(d, balise.indexOf(balise[d], d + 1) + 1);
  let n = 0;
  for (let i = d; i < balise.length; i += 1) {
    if (balise[i] === '{') n += 1;
    else if (balise[i] === '}' && (n -= 1) === 0) return balise.slice(d, i + 1);
  }
  return balise.slice(d);
}

for (const f of fichiers) {
  const chemin = relative(process.cwd(), f).split('\\').join('/');
  const code = readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, blanchi)
    .replace(/(^|[\s;{(,])\/\/[^\n]*/g, (m, avant) => avant + blanchi(m.slice(avant.length)));
  const ligne = (i) => code.slice(0, i).split('\n').length;
  const faute = (i, quoi) => fautes.push(`${chemin}:${ligne(i)} · ${quoi}`);
  const laPiece = /(^|\/)components\/icon\/icon\.(web|native)\.tsx$/.test(chemin);

  if (!laPiece) for (const m of code.matchAll(/from\s+['"](@phosphor-icons\/|phosphor-react-native)/g)) faute(m.index, 'dessin importé de Phosphor : passer par <Icon role>');

  for (const m of code.matchAll(/<([A-Z][\w.]*)(?=\s)/g)) {
    const balise = code.slice(m.index, finDeBalise(code, m.index + m[0].length));
    const graisse = attribut(balise, 'weight');
    if (graisse && GRAISSES.test(graisse)) faute(m.index, `graisse écrite à la main : weight=${graisse}`);
    if (m[1] !== 'Icon') continue;
    if (attribut(balise, 'strokeWidth') || attribut(balise, 'stroke')) faute(m.index, 'trait réglé à la main sur une icône : il se décide dans src/icons.ts');
    const role = /^\{?['"](\w+)['"]\}?$/.exec(attribut(balise, 'role') ?? '')?.[1];
    if (/^\{?['"]active['"]\}?$/.test(graisse ?? '') && role && !PLEINS.has(role) && !signes.has(icons[role])) faute(m.index, `« ${role} » est un objet, pas un état : sans weight="active", il est en deux tons`);
  }
}

for (const d of dessins) if (FAMILLES_DE_SIGNES.test(d) && !signes.has(d)) fautes.push(`src/icons.ts · ${d} est un signe : l'ajouter à LINE_ICONS, sinon il se dessine en deux tons`);
for (const s of signes) if (!dessins.has(s)) fautes.push(`src/icons.ts · LINE_ICONS cite ${s}, qu'aucun rôle n'emploie`);
for (const [role, dessin] of Object.entries(icons)) {
  for (const taille of Object.keys(iconSize)) for (const poids of Object.keys(iconWeight)) {
    const g = glyphWeight(role, taille, poids);
    if (FAMILLES_DE_SIGNES.test(dessin) && g !== 'bold' && g !== 'regular') { fautes.push(`src/icons.ts · le signe « ${role} » (${dessin}) se dessine en ${g}`); break; }
  }
}

const uniques = [...new Set(fautes)];
if (uniques.length) {
  console.error(`✗ Icônes : ${uniques.length} écart(s)\n${uniques.map((x) => `  ${x}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ Icônes : objets en deux tons, signes au trait (${fichiers.length} fichiers, ${dessins.size} dessins)`);
