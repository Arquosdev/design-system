import { strictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { searchKeyAction } from './search-field.logic.ts';

const tout = { open: true, down: true };
const rien = { open: false, down: false };

describe('le clavier du champ de recherche', () => {
  it('Entrée ouvre le premier résultat, quand l’appelant le sait faire', () => {
    strictEqual(searchKeyAction('Enter', 'gsm', tout), 'open');
    strictEqual(searchKeyAction('Enter', 'gsm', rien), null);
  });
  it('la flèche bas descend aux résultats, quand l’appelant le sait faire', () => {
    strictEqual(searchKeyAction('ArrowDown', '', tout), 'down');
    strictEqual(searchKeyAction('ArrowDown', '', rien), null);
  });
  it('Échap efface ce qu’on a tapé, et laisse passer sur un champ vide', () => {
    strictEqual(searchKeyAction('Escape', 'gsm', rien), 'clear');
    strictEqual(searchKeyAction('Escape', '', tout), null);
  });
  it('une autre touche n’est pas interceptée', () => {
    strictEqual(searchKeyAction('a', 'gsm', tout), null);
  });
});
