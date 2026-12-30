import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  actionsSide, inPlaceChoices, numberDraft, numberKeys, parseNumber, readDraft, sameNumber, sameValue, traySide,
  CLEARED, EMAIL_MALFORMED, NUMBER_EXPECTED,
} from './in-place.logic.ts';

test('rien, vide et espaces disent la même chose', () => {
  assert.ok(sameValue(null, ''));
  assert.ok(sameValue(' Claire ', 'Claire'));
  assert.ok(sameValue([], null));
  assert.ok(!sameValue('Claire', 'Clara'));
});

test("l'ordre d'un choix multiple ne fait pas un changement", () => {
  assert.ok(sameValue(['a', 'b'], ['b', 'a']));
  assert.ok(!sameValue(['a'], ['a', 'b']));
});

test('un nombre se tape en français et part en nombre brut', () => {
  assert.equal(numberDraft('12.5'), '12,5');
  assert.equal(numberDraft('3000'), '3000');
  assert.equal(parseNumber('1 250,5'), '1250.5');
  assert.equal(parseNumber('1\u202f250'), '1250');
  assert.equal(parseNumber(''), '');
  assert.equal(parseNumber('12,'), '12');
  assert.equal(parseNumber('1,2,3'), null);
  assert.equal(numberKeys('12 €'), '12 ');
  assert.ok(sameNumber('12.50', '12.5'));
  assert.ok(!sameNumber('', '0'));
});

test("une saisie fausse se dit avant l'envoi", () => {
  assert.equal(readDraft('number', '1-2').refusal, NUMBER_EXPECTED);
  assert.equal(readDraft('email', 'claire@').refusal, EMAIL_MALFORMED);
  assert.deepEqual(readDraft('email', ' claire@arquos.invalid '), { value: 'claire@arquos.invalid', refusal: null });
  assert.deepEqual(readDraft('text', null), { value: '', refusal: null });
});

test("un choix vide de l'appelant se propose, tant qu'il y a une valeur à effacer", () => {
  const options = [{ value: '', label: 'Non renseigné' }, { value: 'a', label: 'A' }];
  assert.deepEqual(inPlaceChoices('a', 'a', options), { choices: [{ value: CLEARED, label: 'Non renseigné' }, { value: 'a', label: 'A' }], value: 'a' });
  assert.equal(inPlaceChoices('', 'a', options).value, CLEARED);
  assert.deepEqual(inPlaceChoices('', '', options), { choices: [{ value: 'a', label: 'A' }], value: '' });
});

test('les boutons vont à droite quand la place existe, dessous sinon', () => {
  assert.equal(actionsSide({ field: 600, text: 100, lines: 1, kind: 'text', buttons: 184 }), 'right');
  assert.equal(actionsSide({ field: 600, text: 500, lines: 1, kind: 'text', buttons: 184 }), 'below');
  assert.equal(actionsSide({ field: 172, text: 80, lines: 1, kind: 'text', buttons: 184 }), 'below');
  assert.equal(actionsSide({ field: 600, text: 100, lines: 2, kind: 'text', buttons: 184 }), 'below');
  assert.equal(actionsSide({ field: 600, text: 100, lines: 1, kind: 'multi', buttons: 184 }), 'below');
  assert.equal(actionsSide({ field: 600, text: 410, lines: 1, kind: 'text', buttons: 200 }), 'below');
  assert.equal(actionsSide({ field: null, text: 40, lines: 1, kind: 'number', buttons: 184 }), 'below');
});

test("les boutons passent au-dessus seulement s'ils y tiennent", () => {
  assert.equal(traySide({ top: 500, bottom: 528, tray: 40, clipTop: 0, clipBottom: 540 }), 'above');
  assert.equal(traySide({ top: 10, bottom: 38, tray: 40, clipTop: 0, clipBottom: 60 }), 'below');
  assert.equal(traySide({ top: 100, bottom: 128, tray: 40, clipTop: 0, clipBottom: 540 }), 'below');
});
