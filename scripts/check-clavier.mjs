// Mesure, au RENDU, ce qu'on fait au clavier et ce qu'entend un lecteur d'écran.
//
//   npm run vitrine && node scripts/check-clavier.mjs
//
// Chaque scénario ouvre une story de la vitrine dans Chrome, la manipule au clavier (ou à la
// souris quand c'est le geste qu'on vérifie) et lit le focus, les rôles et les attributs ARIA.
// Une relecture de classes ne dit pas où va le focus : seul un navigateur le dit.
//
// `VITRINE=<dossier>` pour lire une vitrine construite ailleurs.

import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VITRINE = process.env.VITRINE ? join(ROOT, process.env.VITRINE) : join(ROOT, 'dist-vitrine');

if (!existsSync(join(VITRINE, 'index.json'))) {
  console.error('✗ vitrine absente — lancer `npm run vitrine` d’abord.');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};

const serveur = createServer((req, res) => {
  const chemin = join(VITRINE, decodeURIComponent(req.url.split('?')[0]));
  if (!chemin.startsWith(VITRINE) || !existsSync(chemin)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(chemin)] ?? 'application/octet-stream' });
  res.end(readFileSync(chemin));
});
await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
const port = serveur.address().port;

const index = JSON.parse(readFileSync(join(VITRINE, 'index.json'), 'utf8'));
const stories = Object.values(index.entries).filter((e) => e.type === 'story');
/** L'identifiant d'une story, par son titre et son nom d'export. */
function story(titre, exportName) {
  const s = stories.find((e) => e.title === titre && (e.exportName === exportName || e.name === exportName));
  if (!s) throw new Error(`story introuvable : ${titre} › ${exportName}`);
  return s.id;
}

let navigateur;
try { navigateur = await chromium.launch({ channel: 'chrome' }); } catch { navigateur = await chromium.launch(); }

async function ouvrir(page, titre, exportName) {
  await page.goto(`http://127.0.0.1:${port}/iframe.html?id=${encodeURIComponent(story(titre, exportName))}&viewMode=story`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

/** Ce qui a le focus : son rôle, son nom accessible approché, ses attributs utiles. */
const focus = (page) => page.evaluate(() => {
  const a = document.activeElement;
  if (!a || a === document.body) return { body: true };
  return {
    tag: a.tagName.toLowerCase(),
    role: a.getAttribute('role'),
    texte: (a.getAttribute('aria-label') ?? a.textContent ?? '').trim(),
    rendu: a.hasAttribute('data-focus-rendu'),
    dansDialogue: Boolean(a.closest('[role=dialog]')),
    dansMenu: Boolean(a.closest('[role=menu]')),
  };
});

/** Une touche, puis le temps d'un tour : Radix déplace le focus dans un `setTimeout`. */
async function touche(page, cle) {
  await page.keyboard.press(cle);
  await page.waitForTimeout(60);
}
/** Attendre qu'un élément quitte la page, et que le focus soit rendu. */
async function parti(loc) {
  await loc.waitFor({ state: 'detached' });
  await loc.page().waitForTimeout(60);
}

const echecs = [];
let reussis = 0;
function attendre(cond, message) {
  if (cond) reussis++;
  else echecs.push(message);
}

const SCENARIOS = [
  ['Drawer : non modal, focus entré, Échap, clic dehors et retour du focus', async (page) => {
    await ouvrir(page, 'Composants/Générique/Drawer', 'Filtres');
    await page.getByRole('button', { name: 'Filtres' }).focus();
    await touche(page, 'Enter');
    const dialogue = page.getByRole('dialog', { name: 'Filtres' });
    await dialogue.waitFor();
    // Non modal (Louis, 20/12/2026) : il ne bloque pas la page, un clic sur le rail y mène du premier coup.
    attendre(await dialogue.getAttribute('aria-modal') !== 'true', 'Drawer : redevenu modal, il bloque la page');
    attendre((await focus(page)).dansDialogue, 'Drawer : le focus n’entre pas dans le panneau à l’ouverture');
    await touche(page, 'Escape');
    await parti(dialogue);
    const f = await focus(page);
    attendre(f.texte === 'Filtres', `Drawer : après Échap le focus est sur « ${f.texte ?? 'la page'} », pas sur « Filtres »`);
    // À la souris : le focus revient aussi, sans anneau.
    await page.getByRole('button', { name: 'Filtres' }).click();
    await dialogue.waitFor();
    await page.getByRole('button', { name: 'Fermer' }).click();
    await parti(dialogue);
    const g = await focus(page);
    attendre(g.texte === 'Filtres' && g.rendu, 'Drawer : fermé à la souris, le focus ne revient pas marqué sans anneau sur « Filtres »');
    // Un clic sur la zone couverte ferme, et c'est le calque qui le reçoit, pas la liste derrière.
    await page.getByRole('button', { name: 'Filtres' }).click();
    await dialogue.waitFor();
    const calque = page.locator('[data-slot="drawer-calque"]');
    attendre(await calque.count() === 1, 'Drawer : pas de calque sur la zone couverte');
    await calque.click({ position: { x: 5, y: 5 } });
    await parti(dialogue);
    attendre(true, 'Drawer : un clic sur la zone ne le ferme pas');
  }],

  ['Sheet : fermé à la souris, le focus revient sans anneau', async (page) => {
    await ouvrir(page, 'Composants/Générique/Sheet', 'Defaut');
    const gachette = page.getByRole('button', { name: 'Compléter' });
    await gachette.click();
    const dialogue = page.getByRole('dialog');
    await dialogue.waitFor();
    await page.getByRole('button', { name: 'Fermer' }).first().click();
    await parti(dialogue);
    const f = await focus(page);
    attendre(f.texte === 'Compléter', `Sheet : le focus est sur « ${f.texte ?? 'la page'} » après fermeture`);
    attendre(f.rendu, 'Sheet : le focus rendu après un clic n’est pas marqué `data-focus-rendu`');
    const anneau = await gachette.evaluate((b) => getComputedStyle(b).outlineStyle);
    attendre(anneau === 'none', `Sheet : un anneau (${anneau}) reste sur la gâchette après un clic`);
  }],

  ['AlertDialog ouverte par son état : Échap rend le focus au bouton', async (page) => {
    await ouvrir(page, 'Composants/Générique/AlertDialog', 'Suppression');
    await page.getByRole('button', { name: 'Supprimer le contact' }).focus();
    await touche(page, 'Enter');
    const dialogue = page.getByRole('alertdialog');
    await dialogue.waitFor();
    await touche(page, 'Escape');
    await parti(dialogue);
    const f = await focus(page);
    attendre(f.texte === 'Supprimer le contact', `AlertDialog : après Échap le focus est sur « ${f.texte ?? 'la page'} »`);
  }],

  ['Menu : rôles, flèches, Échap et retour du focus', async (page) => {
    await ouvrir(page, 'Composants/Générique/Menu', 'Actions');
    await page.getByRole('button', { name: 'Actions' }).focus();
    await touche(page, 'Enter');
    const menu = page.getByRole('menu');
    await menu.waitFor();
    const entrees = await menu.getByRole('menuitem').count();
    attendre(entrees >= 5, `Menu : ${entrees} menuitem au lieu d’au moins 5`);
    attendre((await focus(page)).role === 'menuitem', 'Menu : le focus n’est pas sur une entrée à l’ouverture');
    const premier = (await focus(page)).texte;
    await touche(page, 'ArrowDown');
    const second = (await focus(page)).texte;
    attendre(second && second !== premier, 'Menu : la flèche bas ne passe pas à l’entrée suivante');
    await touche(page, 'End');
    attendre((await focus(page)).texte === 'Supprimer l’équipement', 'Menu : Fin ne mène pas à la dernière entrée');
    await touche(page, 'Escape');
    await parti(menu);
    attendre(((await focus(page)).texte ?? '').startsWith('Actions'), 'Menu : après Échap le focus ne revient pas sur « Actions »');
  }],

  ['Menu : un choix annonce l’entrée retenue', async (page) => {
    await ouvrir(page, 'Composants/Générique/Menu', 'Choix');
    await page.getByRole('button', { name: 'Largeur' }).click();
    const coche = page.getByRole('menuitemradio', { name: 'Demi-largeur' });
    await coche.waitFor();
    attendre(await coche.getAttribute('aria-checked') === 'true', 'Menu : l’entrée retenue ne porte pas aria-checked');
  }],

  ['Menu dans un PopoverContent : les flèches parcourent les entrées', async (page) => {
    await ouvrir(page, 'Composants/Générique/Menu', 'DansUnPopover');
    await page.getByRole('button', { name: 'Nouvelle intervention' }).click();
    await page.getByRole('button', { name: 'Visite d’entretien' }).focus();
    await touche(page, 'ArrowDown');
    attendre((await focus(page)).texte === 'Dépannage', 'Menu (Popover) : la flèche bas ne passe pas à l’entrée suivante');
    await touche(page, 'ArrowUp');
    await touche(page, 'ArrowUp');
    attendre((await focus(page)).texte === 'Travaux', 'Menu (Popover) : la flèche haut ne boucle pas sur la dernière entrée');
  }],

  ['FieldRow : la valeur dit ce qu’elle modifie, le focus revient après Entrée et Échap', async (page) => {
    await ouvrir(page, 'Composants/Métier/FieldRow', 'Defaut');
    const valeur = page.getByRole('button', { name: /^.+ : .+, (modifier|ajouter)$/ }).first();
    await valeur.waitFor();
    const nom = await valeur.getAttribute('aria-label');
    attendre(Boolean(nom), 'FieldRow : la valeur modifiable n’a pas de nom « Libellé : valeur, modifier »');
    await valeur.focus();
    await touche(page, 'Enter');
    await touche(page, 'Escape');
    let f = await focus(page);
    attendre(f.texte === nom, `FieldRow : après Échap le focus est sur « ${f.texte ?? 'la page'} »`);
    await touche(page, 'Enter');
    await touche(page, 'End');
    await page.keyboard.type('7');
    await touche(page, 'Enter');
    f = await focus(page);
    attendre(/, (modifier|ajouter)$/.test(f.texte ?? ''), `FieldRow : après Entrée le focus est sur « ${f.texte ?? 'la page'} »`);
    attendre((f.texte ?? '').includes('7'), 'FieldRow : la phrase ne suit pas la valeur enregistrée');
  }],

  ['InPlace : Tab mène à « Enregistrer » puis « Annuler », et quitter avec un changement garde la saisie', async (page) => {
    await ouvrir(page, 'Composants/Métier/InPlace', 'Defaut');
    const valeur = page.getByRole('button', { name: /^Nom : .+, modifier$/ });
    const champ = page.getByRole('textbox', { name: 'Nom' });
    await valeur.focus();
    await touche(page, 'Enter');
    await champ.fill('refus');
    await touche(page, 'Tab');
    attendre((await focus(page)).texte === 'Enregistrer', 'InPlace : Tab ne mène pas à « Enregistrer »');
    await touche(page, 'Tab');
    attendre((await focus(page)).texte === 'Annuler', 'InPlace : le second Tab ne mène pas à « Annuler »');
    await touche(page, 'Tab');
    await page.mouse.click(900, 600);
    attendre(await champ.inputValue() === 'refus', 'InPlace : quitter le champ perd la saisie');
    await champ.press('Enter');
    const refus = page.getByRole('alert');
    await refus.waitFor();
    attendre(await champ.getAttribute('aria-describedby') === await refus.getAttribute('id'), 'InPlace : le refus n’est pas relié au champ');
    attendre(await champ.inputValue() === 'refus', 'InPlace : le refus perd la saisie');
    await champ.press('Escape');
    attendre(/Archives, modifier$/.test((await focus(page)).texte ?? ''), 'InPlace : Échap ne rend pas la valeur, ou pas le focus');
  }],

  ['InPlace : un choix simple attend « Enregistrer »', async (page) => {
    await ouvrir(page, 'Composants/Métier/InPlace', 'Choix');
    await page.getByRole('button', { name: /^État : Moyen/ }).click();
    await page.getByRole('option', { name: 'Bon' }).click();
    attendre(await page.getByRole('button', { name: 'Enregistrer' }).isVisible(), 'InPlace : le choix s’est enregistré seul');
    await page.getByRole('button', { name: 'Annuler' }).click();
    attendre(await page.getByRole('button', { name: /^État : Moyen, modifier/ }).isVisible(), 'InPlace : « Annuler » ne rend pas le choix d’avant');
  }],

  ['Combobox : un libellé par id, la flèche bas ouvre, le focus seul non', async (page) => {
    await ouvrir(page, 'Composants/Générique/Combobox', 'AvecSonLibelle');
    const champ = page.getByLabel('Marque de la machine');
    attendre(await champ.count() === 1, 'Combobox : le libellé ne s’accroche pas au champ par son id');
    await champ.focus();
    attendre(await champ.getAttribute('aria-expanded') === 'false', 'Combobox : le focus seul ouvre la liste, ou aria-expanded ment');
    await touche(page, 'ArrowDown');
    await page.getByRole('option').first().waitFor();
    attendre(await champ.getAttribute('aria-expanded') === 'true', 'Combobox : la flèche bas n’ouvre pas la liste');
  }],

  ['DateField : l’erreur est reliée au champ', async (page) => {
    await ouvrir(page, 'Composants/Générique/DateField', 'Vide');
    const champ = page.getByLabel('Date de visite');
    await champ.focus();
    await page.keyboard.type('31022026');
    await touche(page, 'Tab');
    const relie = await champ.getAttribute('aria-describedby');
    attendre(Boolean(relie), 'DateField : le champ fautif n’a pas d’aria-describedby');
    const message = relie ? await page.locator(`[id="${relie}"]`).textContent() : '';
    attendre(Boolean(message?.trim()), 'DateField : aria-describedby ne vise pas le message d’erreur');
    attendre(await champ.getAttribute('aria-invalid') === 'true', 'DateField : aria-invalid absent sur une date impossible');
  }],

  ['SelectionBar : « Actions » ouvre un panneau qui prend et rend le focus', async (page) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await ouvrir(page, 'Composants/Générique/SelectionBar', 'Defaut');
    const bouton = page.getByRole('button', { name: 'Actions' });
    await bouton.focus();
    await touche(page, 'Enter');
    const panneau = page.getByRole('dialog', { name: 'Actions sur la sélection' });
    await panneau.waitFor();
    attendre(await bouton.getAttribute('aria-expanded') === 'true', 'SelectionBar : aria-expanded absent sur « Actions » ouvert');
    attendre((await focus(page)).dansDialogue, 'SelectionBar : le focus n’entre pas dans le panneau');
    await touche(page, 'Escape');
    await parti(panneau);
    attendre(((await focus(page)).texte ?? '').startsWith('Actions'), 'SelectionBar : après Échap le focus ne revient pas sur « Actions »');
    await page.setViewportSize({ width: 1280, height: 900 });
  }],
];

const page = await navigateur.newPage({ viewport: { width: 1280, height: 900 } });
for (const [nom, scenario] of SCENARIOS) {
  try { await scenario(page); }
  catch (e) { echecs.push(`${nom} : ${e.message.split('\n')[0]}`); }
}
await navigateur.close();
serveur.close();

if (echecs.length) {
  console.error(`\n✗ ${echecs.length} défaut(s) au clavier ou au lecteur d’écran :\n`);
  for (const e of echecs) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`✓ clavier : ${SCENARIOS.length} scénarios, ${reussis} vérifications au rendu`);
