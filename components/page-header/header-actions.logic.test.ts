import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buttonIconDefect, headerActionsDefects, headerControlKind, menuIconsDefect, type HeaderControl } from './header-actions.logic.ts';

const sec = (label: string): HeaderControl => ({ label, kind: 'secondary' });
const bleu = (label: string): HeaderControl => ({ label, kind: 'primary' });
const menu: HeaderControl = { label: 'Actions', kind: 'menu' };
const loupe: HeaderControl = { label: 'Chercher un champ', kind: 'tool' };

describe('headerActionsDefects', () => {
  it('accepte la rangée type : un secondaire, « Actions », un bleu', () => {
    deepStrictEqual(headerActionsDefects([loupe, sec('Nouvelle note'), menu, bleu('Envoyer au client')]), []);
  });

  it('accepte « Actions » bleu seul, et une action seule', () => {
    deepStrictEqual(headerActionsDefects([{ ...menu, primaryMenu: true }]), []);
    deepStrictEqual(headerActionsDefects([bleu('Modifier')]), []);
  });

  // Le défaut du contrat C-2024-355 (Louis, 09/12/2026) : trois secondaires, aucun menu, un bleu.
  it('refuse le défaut du contrat', () => {
    const d = headerActionsDefects([sec('Programmer un changement'), sec('Ajouter une ligne annexe'), sec('Supprimer le contrat'), bleu('Générer le contrat')]);
    strictEqual(d.length, 2);
    strictEqual(d[0].startsWith('3 boutons secondaires'), true);
    strictEqual(d[1], '« Supprimer le contrat » détruit : il va dans « Actions », pas en bouton');
  });

  it('refuse deux bleus, un bleu qui n’est pas à droite, un secondaire après « Actions »', () => {
    deepStrictEqual(headerActionsDefects([bleu('A'), { ...menu, primaryMenu: true }]).length, 2);
    deepStrictEqual(headerActionsDefects([sec('B'), menu]), []);
    deepStrictEqual(headerActionsDefects([menu, sec('B')]), ['un bouton secondaire à droite d’« Actions »']);
  });
});

describe('headerActionsDefects sur une fiche (Louis, 14/12/2026, ticket 1246t8z99we)', () => {
  const bleuMenu: HeaderControl = { ...menu, primaryMenu: true };
  it('accepte « Actions » bleu seul, la loupe à côté, et une fiche sans geste', () => {
    deepStrictEqual(headerActionsDefects([loupe, bleuMenu], { record: true }), []);
    deepStrictEqual(headerActionsDefects([], { record: true }), []);
  });
  it('refuse le secondaire de l’onglet et l’action seule en bouton : tout va dans « Actions »', () => {
    deepStrictEqual(headerActionsDefects([sec('Nouvelle note'), bleuMenu], { record: true }), [
      '« Nouvelle note » est un bouton à côté d’« Actions » : sur une fiche, tout geste est une entrée du menu',
    ]);
    deepStrictEqual(headerActionsDefects([bleu('Générer le contrat')], { record: true }), [
      '« Générer le contrat » est un bouton à côté d’« Actions » : sur une fiche, tout geste est une entrée du menu',
    ]);
  });
  it('refuse « Actions » en contour sur une fiche', () => {
    deepStrictEqual(headerActionsDefects([menu], { record: true }), ['« Actions » n’est pas bleu : sur une fiche, il est le bouton principal']);
  });
  it('laisse la liste à sa règle : création en bleu, « Actions » en contour', () => {
    deepStrictEqual(headerActionsDefects([menu, bleu('Nouvel équipement')]), []);
  });
});

describe('menuIconsDefect', () => {
  it('accepte un menu en texte seul', () => {
    strictEqual(menuIconsDefect([{ label: 'Générer le contrat', icon: false }, { label: 'Supprimer le contrat', icon: false }]), null);
  });
  it('refuse toute icône, en nommant les entrées qui en portent', () => {
    strictEqual(menuIconsDefect([{ label: 'Générer le contrat', icon: false }, { label: 'Supprimer le contrat', icon: true }]),
      'le menu « Actions » porte des icônes (« Supprimer le contrat ») : ses entrées sont en texte seul');
    strictEqual(menuIconsDefect([{ label: 'A', icon: true }, { label: 'B', icon: true }]),
      'le menu « Actions » porte des icônes (« A », « B ») : ses entrées sont en texte seul');
  });
});

describe('headerControlKind', () => {
  it('lit un outil, le menu, le bleu, le secondaire', () => {
    strictEqual(headerControlKind({ text: '', size: 'icon' }), 'tool');
    strictEqual(headerControlKind({ text: 'Actions', variant: 'default' }), 'menu');
    strictEqual(headerControlKind({ text: 'Générer le contrat', variant: 'default' }), 'primary');
    strictEqual(headerControlKind({ text: 'Nouvelle note', variant: 'outline' }), 'secondary');
  });
});

describe('les icônes d’un bouton à texte (Louis, 14/12/2026, ticket 1246t8z99we)', () => {
  it('accepte un bouton sans icône, le « + » d’une création, le chevron d’« Actions », un outil', () => {
    deepStrictEqual(headerActionsDefects([
      { ...loupe, icon: 'search' }, { ...sec('Préparer les factures'), icon: null }, { ...menu, icon: 'expand' }, { ...bleu('Nouveau client'), icon: 'add' },
    ]), []);
  });
  it('refuse toute autre icône sur un bouton à texte', () => {
    deepStrictEqual(headerActionsDefects([{ ...bleu('Préparer les factures'), icon: 'invoice' }]), [
      '« Préparer les factures » porte une icône (invoice) : un bouton à texte n’en a pas, sauf le « + » d’une création et le chevron d’un menu',
    ]);
  });
  it('ne permet le chevron qu’à un menu, et ne juge pas une icône non mesurée', () => {
    strictEqual(buttonIconDefect({ label: 'Exporter', icon: 'expand' }) !== null, true);
    strictEqual(buttonIconDefect({ label: 'Actions', icon: 'expand', menu: true }), null);
    strictEqual(buttonIconDefect({ label: 'Préparer' }), null);
    strictEqual(buttonIconDefect({ label: '', icon: 'search' }), null);
  });
});
