import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { headerActionsDefects, headerControlKind, type HeaderControl } from './header-actions.logic.ts';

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

describe('headerControlKind', () => {
  it('lit un outil, le menu, le bleu, le secondaire', () => {
    strictEqual(headerControlKind({ text: '', size: 'icon' }), 'tool');
    strictEqual(headerControlKind({ text: 'Actions', variant: 'default' }), 'menu');
    strictEqual(headerControlKind({ text: 'Générer le contrat', variant: 'default' }), 'primary');
    strictEqual(headerControlKind({ text: 'Nouvelle note', variant: 'outline' }), 'secondary');
  });
});
