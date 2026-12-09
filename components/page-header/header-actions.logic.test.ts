import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { headerActionsDefects, headerControlKind, menuIconsDefect, type HeaderControl } from './header-actions.logic.ts';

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

describe('headerActionsDefects sur une fiche', () => {
  const bleuMenu: HeaderControl = { ...menu, primaryMenu: true };
  it('accepte un secondaire puis « Actions » bleu, et une action seule en bleu', () => {
    deepStrictEqual(headerActionsDefects([loupe, sec('Nouvelle note'), bleuMenu], { record: true }), []);
    deepStrictEqual(headerActionsDefects([sec('Nouvelle note'), bleu('Générer le contrat')], { record: true }), []);
  });
  // Les captures du 09/12/2026 : « Générer le contrat » en bleu, « Actions » en contour à côté.
  it('refuse l’étape suivante en bouton à côté d’« Actions »', () => {
    deepStrictEqual(headerActionsDefects([sec('Programmer un changement'), menu, bleu('Générer le contrat')], { record: true }), [
      '« Générer le contrat » est bleu à côté d’« Actions » : sur une fiche, l’étape suivante est la première entrée du menu',
      '« Actions » n’est pas bleu : sur une fiche, il est le bouton principal',
    ]);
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

describe('headerActionsDefects : une icône à chaque bouton (Louis, 09/12/2026, ticket 1246t8z8pyt)', () => {
  it('refuse un bouton à texte sans icône, bleu ou secondaire', () => {
    deepStrictEqual(headerActionsDefects([{ ...bleu('Préparer les factures'), icon: null }]), [
      '« Préparer les factures » n’a pas d’icône : un bouton d’en-tête dit son geste par une icône',
    ]);
    deepStrictEqual(headerActionsDefects([{ ...sec('Lancer la révision'), icon: null }, { ...bleu('Nouveau'), icon: 'add' }]).length, 1);
  });
  it('accepte un bouton qui porte son icône, et ne juge ni le menu ni un outil', () => {
    deepStrictEqual(headerActionsDefects([{ ...loupe, icon: null }, { ...sec('Exporter'), icon: 'download' }, { ...menu, icon: null }, { ...bleu('Préparer les factures'), icon: 'invoice' }]), []);
  });
  it('ne juge pas un bouton dont l’icône n’a pas été mesurée', () => {
    deepStrictEqual(headerActionsDefects([bleu('Préparer les factures')]), []);
  });
});
