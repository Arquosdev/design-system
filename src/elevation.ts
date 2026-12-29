// Arquos design system — élévation (ombres).
//
// Quatre niveaux seulement, chacun attaché à un usage précis. L'ombre est le
// token le plus facile à réinventer au call site : s'en tenir à ces trois-là.
//
// Le web consomme `--arq-shadow-*`, le mobile consomme `shadowNative.*`
// (React Native ne comprend pas la syntaxe CSS `box-shadow`).

import { colors } from './colors.ts';

export const shadow = {
  card: '0 2px 8px rgba(0, 0, 0, 0.04)', // un contrôle en relief : curseur, onglet actif, déclencheur
  // ANCIENNE ombre de carte, à côté d'une bordure douce (13/10/2026). Plus aucun composant ne la
  // porte depuis le 02/12/2026 : une carte prend `surface`, sans bordure. Gardée pour les
  // consommateurs qui n'ont pas encore migré.
  block: '0 1px 3px rgba(0, 41, 91, 0.04)',
  // Un bloc blanc sur fond blanc qui doit ressortir : un contour d'un pixel fait d'ombre, puis un halo diffus (Thomas, 04/11/2026, planche G « Anneau »).
  ring: '0 0 0 1px rgba(0, 41, 91, 0.08), 0 2px 8px rgba(0, 41, 91, 0.07)',
  pop: '0 0 0 1px rgba(16, 24, 40, 0.06), 0 2px 4px -1px rgba(16, 24, 40, 0.04), 0 8px 16px -4px rgba(16, 24, 40, 0.08), 0 20px 40px -8px rgba(16, 24, 40, 0.12)', // fenêtres : menus, popovers, boîtes de dialogue, panneaux (en couches douces, 12/11/2026)
  // TOUTE carte, tout bloc, tout encart posé sur la page : son contour EST l'ombre, aucune bordure
  // (12/11/2026, généralisé le 02/12/2026). Louis : « j'aime bien quand on a même pas l'impression
  // qu'il y a des ombres ». Quatre couches teintées du marine, la lumière venant d'en haut : un
  // anneau d'un pixel qui remplace la bordure, un contact serré, puis deux halos diffus qui
  // décollent la carte d'un fond blanc sans le griser. Essayé en direct sur la recette, retenu tel quel.
  surface: '0 0 0 1px rgba(16, 32, 56, 0.07), 0 1px 2px rgba(16, 32, 56, 0.05), 0 3px 6px -2px rgba(16, 32, 56, 0.04), 0 10px 24px -8px rgba(16, 32, 56, 0.07)',
  // Le contour d'un bouton secondaire, au repos et au survol, et la micro-ombre d'un bouton plein.
  control: '0 0 0 1px rgba(16, 24, 40, 0.12), 0 1px 2px 0 rgba(16, 24, 40, 0.06)',
  controlHover: '0 0 0 1px rgba(16, 24, 40, 0.18), 0 1px 2px 0 rgba(16, 24, 40, 0.06)',
  controlSolid: '0 1px 2px 0 rgba(16, 24, 40, 0.1)',
  fab: '0 4px 12px rgba(13, 90, 183, 0.30)', // bouton flottant — teintée de bleu
} as const;

// Équivalents React Native. `elevation` est la propriété Android, les `shadow*`
// sont lues par iOS : les deux sont nécessaires pour un rendu identique.
export const shadowNative = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  // Sur le fond gris du mobile, un rien plus marquée que sur le blanc du web.
  block: {
    shadowColor: '#00295B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  ring: {
    shadowColor: '#00295B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  pop: {
    shadowColor: '#00295B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  fab: {
    shadowColor: '#0D5AB7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export type ShadowToken = keyof typeof shadow;

// LE RELIEF DU BOUTON PRINCIPAL (Louis, 29/12/2026, ticket 1246t8zbx5x). Quatre traits, tous
// déduits de la couleur du bouton, jamais écrits à la main : un dégradé, un peu plus clair en
// haut ; un filet un peu plus foncé ; un trait clair juste sous le bord haut ; une micro-ombre.
//
// Des parts, et non des teintes, parce que le bleu n'est pas toujours celui d'Arquos : le portail
// d'un client porte la couleur de son entreprise. Le web les applique en CSS (`relief-primary`,
// `relief-brand`), le mobile par `reliefNative`.
//
// `topHover` est la borne : le blanc du libellé y fait 4,51 sur le bleu de la marque, pour 4,5
// exigé. `check-contraste.mjs` mesure le point le plus clair, au repos et au survol.
export const relief = {
  top: 0.12, // haut du dégradé au repos, part de blanc (le bas est la couleur même)
  topHover: 0.18, // haut du dégradé au survol
  bottomHover: 0.1, // bas du dégradé au survol
  light: 0.4, // trait clair sous le bord haut, part de blanc
  edge: 0.12, // filet du contour, part de noir
} as const;

/** L'ombre portée du bouton en relief. */
export const reliefDrop = '0 1px 2px rgba(0, 0, 0, 0.08)';

/** `color` mêlée d'une part de blanc ou de noir : le même calcul que `color-mix(in srgb, …)`. */
export function mixColor(color: string, to: 'white' | 'black', part: number): string {
  const target = to === 'white' ? 255 : 0;
  return `#${[1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16))
    .map((v) => Math.round(v + (target - v) * part).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

/** Les teintes du relief d'une couleur. */
export function reliefColors(color: string) {
  return {
    top: mixColor(color, 'white', relief.top),
    bottom: color,
    topHover: mixColor(color, 'white', relief.topHover),
    bottomHover: mixColor(color, 'white', relief.bottomHover),
    light: mixColor(color, 'white', relief.light),
    edge: mixColor(color, 'black', relief.edge),
  };
}

const primaryRelief = reliefColors(colors.primary);

/**
 * Le relief en React Native (nouvelle architecture), à étaler dans le style d'un bouton plein.
 * `pressed` l'aplatit : un bouton enfoncé n'a plus de relief.
 */
export const reliefNative = {
  primary: {
    backgroundColor: colors.primary,
    experimental_backgroundImage: `linear-gradient(${primaryRelief.top}, ${primaryRelief.bottom})`,
    // L'ordre compte : la première ombre est au-dessus. Le filet couvre le premier point du trait clair.
    boxShadow: `inset 0 0 0 1px ${primaryRelief.edge}, inset 0 2px 0 0 ${primaryRelief.light}, ${reliefDrop}`,
  },
  pressed: {
    backgroundColor: colors.primaryDark,
    experimental_backgroundImage: undefined,
    boxShadow: undefined,
  },
};
