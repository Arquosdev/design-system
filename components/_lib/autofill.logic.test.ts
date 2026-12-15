import { test } from 'node:test';
import assert from 'node:assert/strict';

import { NO_AUTOFILL, defaultAutoComplete } from './autofill.ts';

// Ticket 1246t8z9ef9 : sans consigne, Chrome prenait « Numéro de série » pour une carte bancaire.
test('un champ de texte ou de nombre ne se laisse rien remplir', () => {
  for (const type of [undefined, 'text', 'number', 'url']) {
    assert.equal(defaultAutoComplete(type), NO_AUTOFILL, String(type));
  }
});

test('« off » n’est jamais la consigne d’un champ de saisie : Chrome l’ignore pour une carte', () => {
  assert.notEqual(NO_AUTOFILL, 'off');
  assert.equal(NO_AUTOFILL, 'transaction-amount');
});

test('le remplissage reste là où il aide', () => {
  assert.equal(defaultAutoComplete('email'), 'email');
  assert.equal(defaultAutoComplete('tel'), 'tel');
  assert.equal(defaultAutoComplete('password'), 'current-password');
  assert.equal(defaultAutoComplete('search'), 'off');
});

test('une case, un fichier, un bouton ne reçoivent rien', () => {
  for (const type of ['checkbox', 'radio', 'file', 'hidden', 'color', 'range', 'submit']) {
    assert.equal(defaultAutoComplete(type), undefined, type);
  }
});
