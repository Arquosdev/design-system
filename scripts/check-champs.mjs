// UN CHAMP S'AFFICHE D'UNE SEULE FAÇON (Louis, 09/12/2026, ticket 1246t8z8h34) : libellé
// gris à gauche sur 190 px, valeur à droite, le libellé au-dessus seulement sur un
// téléphone. `FieldRow` le porte dans ses deux états — en lecture sur une fiche, en
// saisie (`mode="input"`) dans un panneau qui crée ou modifie. Le libellé AU-DESSUS du
// champ (`<Label>` posé sur son contrôle dans une colonne) est l'écart que ce contrôle
// empêche de revenir, dans l'esprit de `check-tableaux.mjs`.
//
// Il lit chaque `.tsx` des dossiers donnés et compte les `<Label` du design system, et
// les `<label>` HTML en colonne ou reliés par `htmlFor`, qui ne sont pas l'intitulé d'une
// case, d'un interrupteur, d'un bouton radio ou d'une zone de dépôt (ceux-là restent À
// CÔTÉ de leur contrôle, par nature). Une limite, dite plutôt que tue : un libellé écrit
// en `<span>` au-dessus d'un champ n'est pas reconnu ; l'inventaire du ticket les relève. Trois issues pour un tel libellé :
//  - passer la ligne en `<FieldRow mode="input" label=… htmlFor=…>` ;
//  - déclarer l'exception sur sa ligne ou celle d'avant, avec sa raison :
//    « champ: libellé au-dessus — <raison> » ;
//  - laisser le fichier dans la liste d'attente de l'application (`--attente <json>`,
//    `{ "chemin": "lot" }`), le temps que son lot le reprenne.
//
// Le contrôle échoue sur un libellé au-dessus hors de la liste, ET sur une entrée de la
// liste qui n'en porte plus : une attente périmée est un trou par où le suivant passerait.
//
// Usage : node scripts/check-champs.mjs [--attente fichier.json] [--inventaire] <dossier>...

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const option = (nom) => {
  const i = args.indexOf(nom);
  if (i < 0) return null;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const drapeau = (nom) => {
  const i = args.indexOf(nom);
  if (i < 0) return false;
  args.splice(i, 1);
  return true;
};
const fichierAttente = option('--attente');
const inventaire = drapeau('--inventaire');
const dossiers = args.length ? args : ['components'];

const attente = fichierAttente && existsSync(fichierAttente)
  ? JSON.parse(readFileSync(fichierAttente, 'utf8'))
  : {};

const fichiers = [];
const parcourir = (d) => {
  for (const n of readdirSync(d)) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (/\.tsx$/.test(n) && !/\.native\.tsx$/.test(n) && !/\.stories\.tsx$/.test(n)) fichiers.push(p);
  }
};
for (const d of dossiers) parcourir(d);

const CONTROLE_A_COTE = /\b(Checkbox|Switch|RadioGroupItem|RadioGroup)\b|type=["'](checkbox|radio|file)["']/;
const EXCEPTION = /champ: libellé au-dessus/;
const PANNEAU = /<(SheetContent|DrawerContent|DialogContent|AlertDialogContent)\b/;

/** Les libellés au-dessus d'un fichier : leurs numéros de ligne. */
function libellesAuDessus(lignes) {
  const trouves = [];
  lignes.forEach((l, i) => {
    // Le `<Label>` du design system, ou un `<label>` HTML qui coiffe son champ : en
    // colonne (`flex-col`) ou relié par `htmlFor` à un contrôle posé dessous.
    const libelle = /<Label\b/.test(l) || (/<label\b/.test(l) && /flex-col|htmlFor/.test(l));
    if (!libelle) return;
    if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
    if (EXCEPTION.test(l) || EXCEPTION.test(lignes[i - 1] ?? '')) return;
    // L'intitulé d'une case ou d'un interrupteur : à côté de son contrôle, par nature.
    const voisinage = lignes.slice(Math.max(0, i - 3), i + 4).join('\n');
    if (CONTROLE_A_COTE.test(voisinage)) return;
    trouves.push(i + 1);
  });
  return trouves;
}

const compter = (texte, re) => (texte.match(re) ?? []).length;

const lignesInventaire = [];
const fautes = [];
const periment = [];
let lus = 0;
const vus = new Set();
for (const f of fichiers) {
  lus += 1;
  const chemin = relative(process.cwd(), f).split(sep).join('/');
  const texte = readFileSync(f, 'utf8');
  const lignes = texte.split('\n');
  const dessus = libellesAuDessus(lignes);
  if (chemin in attente) {
    vus.add(chemin);
    if (dessus.length === 0) periment.push(chemin);
  } else if (dessus.length > 0) {
    fautes.push(`${chemin}:${dessus.join(',')} · libellé au-dessus du champ : prendre FieldRow mode="input"`);
  }
  if (inventaire) {
    const lecture = compter(texte, /<FieldRow\b(?![^>]*mode=["']input["'])/g);
    const saisie = compter(texte, /<FieldRow\b[^>]*mode=["']input["']/g);
    const corrigibles = compter(texte, /\bonSave=/g);
    const details = compter(texte, /<DetailRow\b/g);
    if (dessus.length || lecture || saisie || details) {
      lignesInventaire.push({
        chemin,
        panneau: PANNEAU.test(texte),
        dessus: dessus.length,
        lecture,
        corrigibles,
        saisie,
        details,
        lot: attente[chemin] ?? (dessus.length ? '—' : 'conforme'),
      });
    }
  }
}
for (const chemin of Object.keys(attente)) {
  if (!vus.has(chemin) && dossiers.some((d) => chemin.startsWith(d.replace(/\/$/, '') + '/'))) periment.push(`${chemin} (n'existe plus)`);
}

if (inventaire) {
  console.log('| Fichier | Panneau | Libellés au-dessus | FieldRow lecture | onSave | FieldRow saisie | DetailRow | Lot |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const l of lignesInventaire.sort((a, b) => a.chemin.localeCompare(b.chemin))) {
    console.log(`| ${l.chemin} | ${l.panneau ? 'oui' : ''} | ${l.dessus || ''} | ${l.lecture || ''} | ${l.corrigibles || ''} | ${l.saisie || ''} | ${l.details || ''} | ${l.lot} |`);
  }
  process.exit(0);
}

if (fautes.length || periment.length) {
  if (fautes.length) console.error(`Libellé au-dessus du champ (prendre FieldRow mode="input", ou dire « champ: libellé au-dessus — raison ») :\n  ${fautes.join('\n  ')}`);
  if (periment.length) console.error(`Liste d'attente périmée, ces fichiers n'ont plus de libellé au-dessus : retirez-les de ${fichierAttente} :\n  ${periment.join('\n  ')}`);
  process.exit(1);
}
const enAttente = Object.keys(attente).length;
console.log(`Champs : ${lus} fichiers lus, aucun libellé au-dessus hors de la liste d'attente${enAttente ? ` (${enAttente} fichiers encore à reprendre, voir ${fichierAttente})` : ''}.`);
