// La grille d'icônes : se déplacer dedans, et ne dessiner que les rangées qu'on voit.

/** Combien d'icônes par rangée. */
export const COLUMNS = 8;
/** La hauteur d'une rangée, en pixels : le calcul des rangées visibles en a besoin avant tout rendu. */
export const ROW = 40;
/** Les rangées montrées d'un coup. */
export const VISIBLE_ROWS = 7;
const MARGIN = 3;

/** L'icône où mène une touche, ou `null` si la touche n'est pas à la grille. */
export function moveTo(key: string, index: number, count: number): number | null {
  if (count === 0) return null;
  const last = count - 1;
  const line = index - (index % COLUMNS);
  const vertical = (n: number) => {
    const to = index + n * COLUMNS;
    // Au bord, la colonne se garde ; la dernière rangée peut être plus courte.
    if (to < 0) return index % COLUMNS;
    return to > last ? (Math.floor(index / COLUMNS) === Math.floor(last / COLUMNS) ? index : last) : to;
  };
  switch (key) {
    case 'ArrowRight': return Math.min(last, index + 1);
    case 'ArrowLeft': return Math.max(0, index - 1);
    case 'ArrowDown': return vertical(1);
    case 'ArrowUp': return vertical(-1);
    case 'PageDown': return vertical(VISIBLE_ROWS);
    case 'PageUp': return vertical(-VISIBLE_ROWS);
    case 'Home': return line;
    case 'End': return Math.min(last, line + COLUMNS - 1);
    default: return null;
  }
}

/** Les icônes à dessiner pour cette position de défilement : `[début, fin[`. */
export function visibleRange(scrollTop: number, count: number): [number, number] {
  const first = Math.max(0, Math.floor(scrollTop / ROW) - MARGIN);
  return [Math.min(first * COLUMNS, count), Math.min((first + VISIBLE_ROWS + 1 + 2 * MARGIN) * COLUMNS, count)];
}

/** Le défilement qui amène une icône à l'écran, au plus court. */
export function scrollFor(index: number, scrollTop: number, height: number): number {
  const top = Math.floor(index / COLUMNS) * ROW;
  if (top < scrollTop) return top;
  return top + ROW > scrollTop + height ? top + ROW - height : scrollTop;
}
