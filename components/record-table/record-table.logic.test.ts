import { strictEqual, deepStrictEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  compare,
  decalageEntete,
  paginationLabel,
  selectionLabel,
  nextSort,
  twoLines,
} from './record-table.logic.ts';

describe('triSuivant', () => {
  it('démarre en croissant sur une colonne neuve', () => {
    deepStrictEqual(nextSort(null, 'annee'), { column: 'annee', direction: 'asc' });
  });

  it('bascule en décroissant au deuxième clic', () => {
    deepStrictEqual(nextSort({ column: 'annee', direction: 'asc' }, 'annee'), {
      column: 'annee',
      direction: 'desc',
    });
  });

  it('retire le tri au troisième clic — l’ordre d’origine porte un sens', () => {
    strictEqual(nextSort({ column: 'annee', direction: 'desc' }, 'annee'), null);
  });

  it('repart de zéro quand on change de colonne', () => {
    deepStrictEqual(nextSort({ column: 'annee', direction: 'desc' }, 'taux'), {
      column: 'taux',
      direction: 'asc',
    });
  });
});

describe('comparer', () => {
  it('range les nombres', () => {
    strictEqual(compare(1978, 2014, 'asc') < 0, true);
    strictEqual(compare(1978, 2014, 'desc') > 0, true);
  });

  it('range le texte selon le français, chiffres compris', () => {
    strictEqual(compare('Équipement 2', 'Équipement 10', 'asc') < 0, true);
  });

  it('renvoie les valeurs absentes en fin de liste, dans les deux sens', () => {
    strictEqual(compare(null, 1978, 'asc') > 0, true);
    strictEqual(compare(null, 1978, 'desc') > 0, true);
    strictEqual(compare('', 'Ascenseur', 'desc') > 0, true);
  });
});

describe('libelleSelection', () => {
  it('accorde le singulier', () => {
    strictEqual(selectionLabel(1, 'équipement'), '1 équipement sélectionné');
  });

  it('accorde le pluriel', () => {
    strictEqual(selectionLabel(5, 'équipement'), '5 équipements sélectionnés');
  });

  it('accepte un pluriel irrégulier', () => {
    strictEqual(selectionLabel(3, 'travail', 'travaux'), '3 travaux sélectionnés');
  });

  it('dit « sélectionné », jamais « retenu »', () => {
    strictEqual(selectionLabel(2, 'écart').includes('retenu'), false);
  });

  it('accorde en genre, pas seulement en nombre', () => {
    /*
      Le participe s'accorde avec le nom, et le genre ne se devine pas d'un mot
      français. La fonction rendait « 3 affaires sélectionnés ».
    */
    strictEqual(selectionLabel(1, 'affaire', undefined, true), '1 affaire sélectionnée');
    strictEqual(selectionLabel(3, 'affaire', undefined, true), '3 affaires sélectionnées');
    // Sans genre, le masculin : c'est le cas le plus fréquent.
    strictEqual(selectionLabel(3, 'écart'), '3 écarts sélectionnés');
    // Le pluriel irrégulier et le genre se combinent.
    strictEqual(
      selectionLabel(2, 'sollicitation', 'sollicitations', true),
      '2 sollicitations sélectionnées',
    );
  });
});

describe('libellePagination', () => {
  it('situe la page dans le total', () => {
    strictEqual(paginationLabel(1, 25, 184), '1 à 25 sur 184');
  });

  it('dit le vide plutôt que « 0 à 0 sur 0 »', () => {
    strictEqual(paginationLabel(0, 0, 0), 'Aucun élément');
  });
});

describe('decalageEntete', () => {
  it('ne bouge pas tant que le tableau est entièrement sous le haut de la zone', () => {
    strictEqual(decalageEntete(100, 140, 2000, 36), 0);
    strictEqual(decalageEntete(100, 100, 2000, 36), 0);
  });

  it('descend de ce que le tableau a passé sous le haut de la zone', () => {
    strictEqual(decalageEntete(100, -1100, 4000, 36), 1200);
  });

  it('ne sort jamais du tableau : il s’arrête sur la dernière ligne', () => {
    strictEqual(decalageEntete(100, -5000, 4000, 36), 3964);
  });
});

describe('twoLines', () => {
  it('garde le nom en premier et l’adresse dessous', () => {
    deepStrictEqual(twoLines('Résidence Les Tilleuls', '12 rue des Lilas, Nantes'), ['Résidence Les Tilleuls', '12 rue des Lilas, Nantes']);
  });

  it('monte l’adresse en premier quand le nom manque, sans rien dessous', () => {
    deepStrictEqual(twoLines(null, '12 rue des Lilas, Nantes'), ['12 rue des Lilas, Nantes', null]);
    deepStrictEqual(twoLines('   ', '12 rue des Lilas, Nantes'), ['12 rue des Lilas, Nantes', null]);
  });

  it('ne garde pas de seconde ligne vide', () => {
    deepStrictEqual(twoLines('Résidence Les Tilleuls', ''), ['Résidence Les Tilleuls', null]);
    deepStrictEqual(twoLines(null, null), [null, null]);
  });
});
