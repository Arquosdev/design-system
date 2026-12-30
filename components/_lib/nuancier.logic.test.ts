import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { colors, palette, tagPalette } from '../../src/colors.ts';

/*
  LE NUANCIER (Louis, 30/12/2026, ticket 1246t8zbzhf). Ce qui en fait un système se mesure : dix tons par
  couleur, du plus clair au plus foncé, et un même ton à la même clarté d'une couleur à l'autre.
*/

const TONS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
const RAMPES = Object.entries(palette).filter(([, r]) => typeof r !== 'string') as [string, Record<number, string>][];

/** La clarté OKLCH d'une couleur #RRVVBB, de 0 à 1. */
function clarte(hex: string): number {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * v + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * v + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * v + 0.6299787005 * b);
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}

describe('le nuancier', () => {
  it('a onze couleurs de dix tons, du plus clair au plus foncé', () => {
    assert.equal(RAMPES.length, 11);
    for (const [nom, rampe] of RAMPES) {
      assert.deepEqual(Object.keys(rampe).map(Number), [...TONS], nom);
      TONS.slice(1).forEach((t, i) => assert.ok(clarte(rampe[t]) < clarte(rampe[TONS[i]]), `${nom} ${t} plus clair que ${TONS[i]}`));
    }
  });

  it('donne la même clarté au même ton : deux étiquettes voisines pèsent pareil', () => {
    // Les tons des étiquettes et des états. Au milieu, les couleurs de la marque imposent la leur.
    for (const t of [50, 100, 200, 600, 700] as const) {
      const l = RAMPES.map(([, r]) => clarte(r[t]));
      const ecart = Math.max(...l) - Math.min(...l);
      assert.ok(ecart < 0.035, `ton ${t} : ${ecart.toFixed(3)} d'écart de clarté`);
    }
  });

  it('garde les couleurs de la marque telles quelles', () => {
    assert.equal(colors.primary, '#0D5AB7');
    assert.equal(colors.warning, '#FFA522');
    assert.equal(colors.brand, '#00295B');
    // La barre de navigation du web est grise depuis le 30/12/2026.
    assert.equal(colors.navBg, palette.grey[50]);
    assert.equal(colors.brandBand, '#00234F');
  });

  it('puise chaque teinte d’étiquette dans une rampe', () => {
    const connus = new Set(RAMPES.flatMap(([, r]) => Object.values(r)));
    for (const [nom, t] of Object.entries(tagPalette)) for (const c of Object.values(t)) assert.ok(connus.has(c), `${nom} : ${c}`);
  });
});
