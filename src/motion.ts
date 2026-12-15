// Arquos design system — durées de transition, en millisecondes.
//
// Trois durées, chacune attachée à ce qu'elle accompagne. `CLAUDE.md` interdit
// d'écrire une valeur de design en dur ; les composants du dépôt écrivaient
// pourtant `duration-150` et `duration-200` sans qu'aucun token existe.
//
// Au-delà de 300 ms, une transition se remarque au lieu d'accompagner. En deçà
// de 100, elle ne se voit pas et vaut autant que rien.

export const duration = {
  /** Un retour immédiat : survol, focus, opacité. */
  rapide: 150,
  /** Une bascule visible : un chevron qui pivote, un onglet qui glisse. */
  normal: 200,
  /** Une surface qui entre ou sort : panneau, modale, feuille. */
  lent: 300,
} as const;

/**
 * La courbe par défaut. Sortie douce : le mouvement démarre franchement et
 * s'arrête sans à-coup, ce qui se lit comme « posé » plutôt que « stoppé ».
 */
export const easing = 'cubic-bezier(0.2, 0, 0, 1)';

export type DurationToken = keyof typeof duration;

/**
 * LE GLISSEMENT D'UN SÉLECTEUR (Louis, 15/12/2026, ticket 1246t8z9byf) : la marque du
 * choix courant (la capsule bleue de la barre du bas de myArquos, le segment blanc d'un
 * `SegmentedTabs`, le trait d'un onglet) glisse du choix quitté au choix pris, au lieu de
 * sauter. Un seul rythme pour tous, celui de la barre du bas que Louis a aimée : 280 ms,
 * sortie cubique (`Easing.out(Easing.cubic)` de Reanimated, qui s'écrit ainsi en CSS).
 *
 * Ce n'est pas un cran de l'échelle `duration` : c'est UN mouvement, nommé, que le web
 * (`--arq-duration-glissement`, `ease-glissement`) et le téléphone (`glide.bezier`) lisent
 * au même endroit. Coupé quand l'appareil demande moins d'animations.
 */
export const glide = {
  duration: 280,
  easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
  /** Les quatre points de la courbe, pour `Easing.bezier(...)` de React Native. */
  bezier: [0.33, 1, 0.68, 1] as const,
} as const;
