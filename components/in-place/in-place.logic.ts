// Ce que la correction en place sait, indépendamment de la plateforme.

import { choiceMenu, emailValide, type FieldOption } from '../field-row/field-row.logic.ts';

export type InPlaceKind = 'text' | 'long' | 'number' | 'choice' | 'multi' | 'date' | 'email';
export type InPlaceValue = string | string[] | null;

/**
 * Ce que rend un enregistrement.
 *
 * Une promesse grise les boutons jusqu'à sa réponse. Résolue par un texte, c'est le REFUS : il
 * se dit sous le champ, qui reste ouvert avec la saisie ; un texte VIDE, c'est « rien n'est écrit,
 * rien n'est à dire » (une confirmation qu'on a fermée). Résolue par rien, c'est enregistré.
 */
export type InPlaceSave = void | Promise<string | null | undefined | void>;

/** Le refus d'un envoi qui n'est pas arrivé (réseau coupé, erreur du serveur). */
export const SAVE_FAILED = 'Pas enregistré. Réessayez.';
export const NUMBER_EXPECTED = 'Un nombre est attendu.';
export const EMAIL_MALFORMED = 'Cette adresse email est mal formée.';

/** Deux valeurs qui disent la même chose : rien et vide se valent, l'ordre d'un choix multiple ne compte pas. */
export function sameValue(a: InPlaceValue, b: InPlaceValue): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    const liste = (v: InPlaceValue) => [...(Array.isArray(v) ? v : v ? [v] : [])].sort();
    const x = liste(a);
    const y = liste(b);
    return x.length === y.length && x.every((v, i) => v === y[i]);
  }
  return (a ?? '').trim() === (b ?? '').trim();
}

/** Le nombre brut tel qu'on le tape en français : « 12.5 » s'ouvre « 12,5 ». */
export function numberDraft(value: InPlaceValue): string {
  const t = typeof value === 'string' ? value.trim() : '';
  return /^-?\d+\.\d+$/.test(t) ? t.replace('.', ',') : t;
}

/** Ce qu'on garde d'une frappe dans un champ de nombre. */
export function numberKeys(text: string): string {
  return text.replace(/[^\d.,\s-]/g, '');
}

/** La frappe rendue en nombre brut, point décimal : « 1 250,5 » donne « 1250.5 ». `null` si ce n'est pas un nombre. */
export function parseNumber(text: string): string | null {
  const t = text.replace(/\s/g, '').replace(',', '.');
  if (t === '') return '';
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(t) ? t.replace(/\.$/, '') : null;
}

/** Ce qu'une saisie a de faux avant tout envoi, et la valeur à envoyer sinon. */
export function readDraft(kind: InPlaceKind, draft: InPlaceValue): { value: string | string[]; refusal: string | null } {
  if (Array.isArray(draft)) return { value: draft, refusal: null };
  const t = (draft ?? '').trim();
  if (kind === 'number') {
    const n = parseNumber(t);
    return n === null ? { value: t, refusal: NUMBER_EXPECTED } : { value: n, refusal: null };
  }
  if (kind === 'email' && !emailValide(t)) return { value: t, refusal: EMAIL_MALFORMED };
  return { value: t, refusal: null };
}

/** Le dernier zéro ne compte pas : « 12,50 » et « 12.5 » sont le même nombre. */
export function sameNumber(a: string, b: string): boolean {
  if (a === b) return true;
  if (a === '' || b === '') return false;
  return Number(a) === Number(b);
}

/** Le choix vide d'un appelant, sous une valeur que la liste sait proposer : elle écarte les vides. */
export const CLEARED = '__vide__';

/**
 * Les choix d'une correction et celui qui est retenu. Un choix de valeur vide donné par l'appelant
 * (« Non renseigné ») efface : il se propose tant qu'il y a une valeur à effacer.
 */
export function inPlaceChoices(draft: string, saved: string, options: readonly FieldOption[]): { choices: { value: string; label: string }[]; value: string } {
  const vide = saved === '' ? undefined : options.find((o) => o.value === '');
  const { choices } = choiceMenu(draft, options.filter((o) => o.value !== ''));
  return {
    choices: [...(vide ? [{ value: CLEARED, label: vide.label }] : []), ...choices.filter((o) => o.value !== '').map((o) => ({ value: o.value, label: o.label }))],
    value: draft === '' && vide ? CLEARED : draft,
  };
}

/** La place que prennent « Enregistrer » et « Annuler » à droite du champ, marge comprise. */
export const ACTIONS_WIDTH = 184;
/** En deçà, une colonne n'a pas la place d'un champ et de deux boutons. */
export const WIDE_FIELD = 360;

/**
 * Où vont les deux boutons : à droite du champ quand la valeur tient sur une ligne et laisse la
 * place, sinon juste dessous, posés par-dessus la page.
 */
export function actionsSide(m: { field: number | null; text: number; lines: number; kind: InPlaceKind }): 'right' | 'below' {
  if (m.field === null || m.field < WIDE_FIELD) return 'below';
  if (m.kind === 'multi' || m.kind === 'long' || m.lines > 1) return 'below';
  return m.text <= m.field - ACTIONS_WIDTH ? 'right' : 'below';
}

/** Au-dessus du champ seulement s'il n'y a pas la place dessous et qu'il y en a au-dessus. */
export function traySide(m: { top: number; bottom: number; tray: number; clipTop: number; clipBottom: number }): 'below' | 'above' {
  const dessous = m.clipBottom - m.bottom;
  const dessus = m.top - m.clipTop;
  return dessous < m.tray && dessus >= m.tray ? 'above' : 'below';
}
