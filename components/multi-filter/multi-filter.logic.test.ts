import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { filterOptions, matchesFilter, toggleValue, triggerText } from './multi-filter.logic.ts';

const STATUTS = [
  { value: 'client', label: 'Client' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'parti', label: 'Parti' },
];

describe('triggerText', () => {
  it('dit le nom du filtre seul quand rien n’est coché', () => {
    strictEqual(triggerText('Statut', STATUTS, []), 'Statut');
  });
  it('dit le choix quand il est seul', () => {
    strictEqual(triggerText('Statut', STATUTS, ['prospect']), 'Statut : Prospect');
  });
  it('compte les choix quand il y en a plusieurs', () => {
    strictEqual(triggerText('Statut', STATUTS, ['client', 'parti']), 'Statut · 2');
  });
});

describe('toggleValue', () => {
  it('coche puis décoche', () => {
    deepStrictEqual(toggleValue(STATUTS, [], 'parti'), ['parti']);
    deepStrictEqual(toggleValue(STATUTS, ['parti'], 'parti'), []);
  });
  it('range les choix dans l’ordre des options', () => {
    deepStrictEqual(toggleValue(STATUTS, ['parti'], 'client'), ['client', 'parti']);
  });
});

describe('filterOptions', () => {
  it('ignore accents et casse', () => {
    deepStrictEqual(
      filterOptions([{ value: 'e', label: 'Électrique' }, { value: 'h', label: 'Hydraulique' }], 'elec').map((o) => o.value),
      ['e'],
    );
  });
});

describe('matchesFilter', () => {
  it('laisse tout passer quand rien n’est coché', () => {
    strictEqual(matchesFilter([], 'x'), true);
    strictEqual(matchesFilter([], null), true);
  });
  it('garde une ligne dont la valeur est cochée', () => {
    strictEqual(matchesFilter(['client', 'parti'], 'parti'), true);
    strictEqual(matchesFilter(['client'], 'parti'), false);
    strictEqual(matchesFilter(['client'], null), false);
  });
  it('garde une ligne à plusieurs valeurs dont l’une est cochée', () => {
    strictEqual(matchesFilter(['gmao'], ['features', 'gmao']), true);
  });
});
