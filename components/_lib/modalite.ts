/*
  LE FOCUS REVIENT TOUJOURS, L'ANNEAU SE CACHE À LA SOURIS.

  Un panneau, une boîte de dialogue ou un menu rendent le focus à ce qui les a ouverts en se
  refermant, au clavier comme à la souris : sans cela, qui navigue au clavier repartait du haut
  de la page. Refermé à la souris, l'élément qui reçoit ce focus est marqué `data-focus-rendu`,
  et les utilitaires `focus-ring` et `focus-ring-within` ne dessinent pas l'anneau sur lui. La
  marque tombe dès qu'il perd le focus.

  Le dernier geste (pointeur ou clavier) se lit aussi dans la page, `<html data-modalite>`, pour
  les anneaux dessinés autrement que par `focus-ring`.
*/

let dernierGeste: 'pointeur' | 'clavier' = 'clavier';

const noter = (g: 'pointeur' | 'clavier') => {
  dernierGeste = g;
  document.documentElement.dataset.modalite = g;
};

if (typeof document !== 'undefined') {
  // Rien au chargement : un attribut posé avant l'hydratation la ferait diverger du rendu serveur.
  document.addEventListener('pointerdown', () => noter('pointeur'), true);
  document.addEventListener('keydown', (e) => {
    // Un raccourci (⌘K) n'est pas une navigation au clavier.
    if (!e.metaKey && !e.ctrlKey && !e.altKey) noter('clavier');
  }, true);
}

/** Le dernier geste était-il un clic, un toucher ? */
export const aLaSouris = (): boolean => dernierGeste === 'pointeur';

/** Marque un élément qui reçoit un focus rendu après un geste de souris : pas d'anneau sur lui. */
function marquer(el: Element | null) {
  if (!(el instanceof HTMLElement) || !aLaSouris()) return;
  el.setAttribute('data-focus-rendu', '');
  el.addEventListener('blur', () => el.removeAttribute('data-focus-rendu'), { once: true });
}

/**
 * Le prochain élément qui reçoit le focus, dans ce même tour, est marqué si le dernier geste était
 * à la souris. À appeler juste avant que Radix (ou l'appelant) ne rende le focus.
 */
export function marquerLeFocusRendu() {
  if (typeof document === 'undefined' || !aLaSouris()) return;
  const surFocus = (e: FocusEvent) => marquer(e.target as Element);
  document.addEventListener('focusin', surFocus, { capture: true, once: true });
  setTimeout(() => document.removeEventListener('focusin', surFocus, true), 0);
}

/** Rend le focus à un élément, sans anneau si le geste était à la souris. */
export function rendreLeFocus(el: HTMLElement | null | undefined) {
  if (!el || !el.isConnected) return;
  marquerLeFocusRendu();
  el.focus({ preventScroll: true });
}

/**
 * Pour `onCloseAutoFocus` : le focus revient à la gâchette, sans anneau s'il revient après un clic.
 * L'appelant garde la main : un `preventDefault` de sa part est respecté tel quel.
 */
export function sansAnneauALaSouris(appelant?: (e: Event) => void) {
  return (e: Event) => {
    appelant?.(e);
    if (!e.defaultPrevented) marquerLeFocusRendu();
  };
}
