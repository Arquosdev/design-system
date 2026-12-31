import { deepStrictEqual, ok, strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { COLUMNS, ROW, VISIBLE_ROWS, moveTo, scrollFor, visibleRange } from './icon-field.logic.ts';

describe('IconField : la grille', () => {
  it('se parcourt au clavier sans sortir ni sauter de colonne', () => {
    strictEqual(moveTo('ArrowRight', 0, 20), 1);
    strictEqual(moveTo('ArrowRight', 19, 20), 19);
    strictEqual(moveTo('ArrowLeft', 0, 20), 0);
    strictEqual(moveTo('ArrowDown', 3, 20), 3 + COLUMNS);
    strictEqual(moveTo('ArrowDown', 14, 20), 19, 'la dernière rangée est plus courte');
    strictEqual(moveTo('ArrowDown', 17, 20), 17);
    strictEqual(moveTo('ArrowUp', 11, 20), 3);
    strictEqual(moveTo('ArrowUp', 3, 20), 3);
    strictEqual(moveTo('Home', 13, 20), 8);
    strictEqual(moveTo('End', 17, 20), 19);
    strictEqual(moveTo('a', 0, 20), null);
    strictEqual(moveTo('ArrowDown', 0, 0), null);
  });

  it('ne dessine que ce qui se voit, et jamais un trou', () => {
    for (const haut of [0, 37, ROW * 50 + 11, ROW * 180]) {
      const [debut, fin] = visibleRange(haut, 1512);
      ok(fin - debut <= 120, `${fin - debut} icônes dessinées`);
      strictEqual(debut % COLUMNS, 0);
      ok(debut <= Math.floor(haut / ROW) * COLUMNS);
      ok(fin >= Math.min(1512, Math.ceil((haut + VISIBLE_ROWS * ROW) / ROW) * COLUMNS));
    }
    deepStrictEqual(visibleRange(0, 3), [0, 3]);
    deepStrictEqual(visibleRange(9000, 3), [3, 3]);
  });

  it('amène une icône à l’écran au plus court', () => {
    strictEqual(scrollFor(0, 200, 280), 0);
    strictEqual(scrollFor(COLUMNS * 7, 0, 280), ROW);
    strictEqual(scrollFor(COLUMNS * 3, 0, 280), 0);
  });
});
