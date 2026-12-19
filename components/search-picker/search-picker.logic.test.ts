import { test } from 'node:test';
import assert from 'node:assert/strict';

import { pickerInputText, pickerPlaceholder } from './search-picker.logic.ts';

test('fermé, le champ montre la valeur retenue ; ouvert, ce qu’on tape', () => {
  assert.equal(pickerInputText('Résidence du Parc', false, 'por'), 'Résidence du Parc');
  assert.equal(pickerInputText('Résidence du Parc', true, ''), '');
  assert.equal(pickerInputText('Résidence du Parc', true, 'por'), 'por');
});

test('ouvert sur une valeur retenue, elle passe en filigrane', () => {
  assert.equal(pickerPlaceholder('Résidence du Parc', true, 'Nom ou adresse'), 'Résidence du Parc');
  assert.equal(pickerPlaceholder('', true, 'Nom ou adresse'), 'Nom ou adresse');
  assert.equal(pickerPlaceholder('Résidence du Parc', false, 'Nom ou adresse'), 'Nom ou adresse');
});
