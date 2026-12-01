import { test } from 'node:test';
import assert from 'node:assert/strict';

import { heatLevel, niceScale, ratio, shares, shorten, stackTotal, toneOf } from './chart.logic.ts';

test('un axe s’arrête sur un nombre rond, graduations comprises', () => {
  assert.deepEqual(niceScale(47), { min: 0, max: 50, ticks: [0, 10, 20, 30, 40, 50] });
  assert.deepEqual(niceScale(1830).max, 2000);
  assert.deepEqual(niceScale(0.34).max, 0.4);
});

test('un axe vide reste un axe', () => {
  assert.deepEqual(niceScale(0), { min: 0, max: 1, ticks: [0, 1] });
  assert.deepEqual(niceScale(Number.NaN), { min: 0, max: 1, ticks: [0, 1] });
});

test('un axe descend sous zéro quand une valeur est négative', () => {
  const s = niceScale(40, -12);
  assert.ok(s.min <= -12 && s.max >= 40 && s.ticks.includes(0));
});

test('la position d’une valeur, les sommes et les parts', () => {
  assert.equal(ratio(25, { min: 0, max: 50 }), 0.5);
  assert.equal(stackTotal([1, null, 3]), 4);
  assert.deepEqual(shares([1, 3, null]), [25, 75, 0]);
  assert.deepEqual(shares([0, 0]), [0, 0]);
});

test('cinq paliers de chaleur, jamais un dégradé illisible', () => {
  assert.equal(heatLevel(null, 10), 0);
  assert.equal(heatLevel(0, 10), 0);
  assert.equal(heatLevel(1, 10), 1);
  assert.equal(heatLevel(10, 10), 4);
});

test('les teintes reviennent après six séries, et un libellé long s’abrège', () => {
  assert.equal(toneOf(0), 'chart1');
  assert.equal(toneOf(6), 'chart1');
  assert.equal(shorten('Angers Nord', 20), 'Angers Nord');
  assert.equal(shorten('Maintenance préventive des ascenseurs', 10), 'Maintenan…');
});
