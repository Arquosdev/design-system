import { SEARCH_THRESHOLD } from '../combobox/combobox.logic.ts';
/*
  Le métier du filtre à choix multiples, sans React.

  Une règle avant tout : **rien de coché, c'est tout montrer.** Un filtre qui
  n'a rien retenu ne restreint rien ; il n'existe pas de « Tous » à cocher, qui
  ferait deux façons de dire la même chose et une case qu'on décoche sans
  savoir ce qu'elle veut dire.
*/

export interface MultiFilterOption {
  value: string;
  label: string;
  /** Le nombre de lignes que ce choix garderait, à droite de la case. */
  count?: number;
}

/**
 * Ce que dit la gâchette.
 *
 * - rien de coché : le nom du filtre seul (« Statut ») ;
 * - un choix : son libellé, après le nom (« Statut : Client ») ;
 * - plusieurs : leur nombre (« Statut · 3 »). Énumérer trois libellés dans un
 *   bouton de 28 px n'en laisse lire aucun.
 */
export function triggerText(
  label: string,
  options: readonly MultiFilterOption[],
  values: readonly string[],
): string {
  if (values.length === 0) return label;
  if (values.length === 1) {
    const choix = options.find((o) => o.value === values[0]);
    return `${label} : ${choix?.label ?? values[0]}`;
  }
  return `${label} · ${values.length}`;
}

/** Coche ou décoche un choix, en gardant l'ordre des options. */
export function toggleValue(
  options: readonly MultiFilterOption[],
  values: readonly string[],
  value: string,
): string[] {
  const suite = new Set(values);
  if (suite.has(value)) suite.delete(value);
  else suite.add(value);
  const ordre = options.map((o) => o.value).filter((v) => suite.has(v));
  // Une valeur retenue hors des options (venue de l'adresse) reste retenue.
  const ailleurs = [...suite].filter((v) => !options.some((o) => o.value === v));
  return [...ordre, ...ailleurs];
}

const sansAccents = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Les choix dont le libellé contient chaque mot tapé, accents et casse ignorés. */
export function filterOptions(
  options: readonly MultiFilterOption[],
  query: string,
): readonly MultiFilterOption[] {
  const mots = sansAccents(query).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return options;
  return options.filter((o) => {
    const l = sansAccents(o.label);
    return mots.every((m) => l.includes(m));
  });
}

/**
 * Une ligne passe-t-elle le filtre ? Rien de coché : oui. Sinon, sa valeur
 * (ou l'une de ses valeurs, pour un champ qui en porte plusieurs) doit être
 * cochée.
 */
export function matchesFilter(
  values: readonly string[],
  rowValue: string | readonly string[] | null | undefined,
): boolean {
  if (values.length === 0) return true;
  if (rowValue == null) return false;
  if (typeof rowValue === 'string') return values.includes(rowValue);
  return rowValue.some((v) => values.includes(v));
}

/** Au-delà de ce nombre de choix, la liste a son champ de recherche : le seuil de `Combobox`. */
export const MULTI_FILTER_SEARCH_THRESHOLD = SEARCH_THRESHOLD;
