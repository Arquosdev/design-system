// Le métier des graphiques, sans React (décision 0160 de la web) : l'échelle
// d'un axe, ses graduations, la teinte d'une série. Testé sans navigateur.

/** Les teintes de série, dans l'ordre : de la marine au bleu pâle, puis l'orange et le gris. */
export const SERIES_TONES = ['chart1', 'chart2', 'chart3', 'chart4', 'chart5', 'chart6'] as const;
export type SeriesTone = (typeof SERIES_TONES)[number];

/** La teinte d'une série par son rang ; au-delà de six, elles reviennent. */
export const toneOf = (index: number): SeriesTone => SERIES_TONES[index % SERIES_TONES.length];

/**
 * L'échelle d'un axe : un maximum « rond » et ses graduations.
 *
 * Un axe qui s'arrête à 47 se lit mal ; 50, avec 0, 25, 50, se lit d'un coup
 * d'œil. Le pas est 1, 2, 2,5 ou 5 fois une puissance de dix, et il y a quatre
 * à six graduations. Un maximum nul ou négatif rend un axe de 0 à 1 : les
 * barres sont à plat, l'axe reste (règle du tableau de bord : jamais d'état
 * vide dans une carte).
 */
export function niceScale(max: number, min = 0, targetTicks = 4): { min: number; max: number; ticks: number[] } {
  const lo = Math.min(0, min);
  const hi = Math.max(0, max);
  if (!Number.isFinite(hi) || !Number.isFinite(lo) || hi - lo <= 0) return { min: 0, max: 1, ticks: [0, 1] };
  const raw = (hi - lo) / targetTicks;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => (hi - lo) / s <= targetTicks + 1) ?? 10 * power;
  const niceMin = Math.floor(lo / step) * step;
  const niceMax = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let t = niceMin; t <= niceMax + step / 1e6; t += step) ticks.push(Number(t.toFixed(10)));
  return { min: niceMin, max: niceMax, ticks };
}

/** La position d'une valeur sur l'échelle, de 0 à 1. */
export const ratio = (value: number, scale: { min: number; max: number }) =>
  scale.max === scale.min ? 0 : (value - scale.min) / (scale.max - scale.min);

/** La somme des valeurs connues d'une colonne empilée. */
export const stackTotal = (values: readonly (number | null)[]) => values.reduce<number>((a, v) => a + (v ?? 0), 0);

/** Les parts d'une répartition, en pourcentage de leur somme (0 si la somme est nulle). */
export function shares(values: readonly (number | null)[]): number[] {
  const total = stackTotal(values.map((v) => (v !== null && v > 0 ? v : 0)));
  return values.map((v) => (total > 0 && v !== null && v > 0 ? (v / total) * 100 : 0));
}

/**
 * L'intensité d'une case de tableau croisé, de 0 à 4 : cinq paliers, pas un
 * dégradé continu, pour que deux cases voisines restent distinguables et que
 * l'encre de la case garde son contraste.
 */
export function heatLevel(value: number | null, max: number): 0 | 1 | 2 | 3 | 4 {
  if (value === null || value <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((value / max) * 4))) as 1 | 2 | 3 | 4;
}

/** Un libellé d'axe abrégé quand la place manque : les N premiers caractères et « … ». */
export function shorten(label: string, max: number): string {
  return label.length <= max ? label : `${label.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}
