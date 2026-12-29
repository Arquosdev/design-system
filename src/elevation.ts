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
  // Un bouton NON CLIQUABLE : le filet et le trait clair des autres, SANS ombre portée. Il a leur
  // forme, et il est à plat : rien ne le décolle de la page (Louis, 29/12/2026).
  controlInactive: `inset 0 0 0 1px ${colors.border}, inset 0 2px 0 0 ${colors.bgMuted}`,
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

// LE RELIEF DES BOUTONS (Louis, 29/12/2026, ticket 1246t8zbx5x). D'abord le principal. Quatre traits, tous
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

/**
 * Le relief du bouton qui détruit : la même amplitude, prise vers le bas. Le rouge est plus clair
 * que le bleu : douze parts de blanc en haut feraient tomber le libellé à 4,45. Le haut s'éclaircit
 * donc peu (5,10 ; 4,60 au survol) et c'est le BAS qui fonce.
 */
export const reliefDanger = {
  top: 0.04, // part de blanc
  bottom: 0.1, // part de NOIR
  topHover: 0.1, // part de blanc (le bas au survol est la couleur même)
  light: 0.36, // part de blanc
  edge: 0.22, // part de noir
} as const;

/**
 * Le relief du bouton BLANC (`outline`, outils de liste, sélecteurs) : du blanc vers un gris à
 * peine posé, un cran plus gris au survol. Le contour reste l'ombre `control`.
 */
export const reliefOutline = {
  top: colors.bg,
  bottom: colors.bgMuted,
  topHover: colors.bgMuted,
  bottomHover: colors.borderSoft,
} as const;

/** Le relief du bouton bleu pâle (`secondary`) : `top` et `bottomHover` en parts, `edge` en part de la marque. */
export const reliefSecondary = { top: 0.5, topHover: 0.2, edge: 0.2 } as const;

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

/** Une part de `color` posée sur `on` : `color-mix(in srgb, color part, on)`. */
function blend(color: string, on: string, part: number): string {
  return `#${[1, 3, 5]
    .map((i) => [parseInt(color.slice(i, i + 2), 16), parseInt(on.slice(i, i + 2), 16)])
    .map(([c, o]) => Math.round(o + (c - o) * part).toString(16).padStart(2, '0'))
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

/** Les teintes du relief du bouton qui détruit. */
export function reliefDangerColors(color: string) {
  return {
    top: mixColor(color, 'white', reliefDanger.top),
    bottom: mixColor(color, 'black', reliefDanger.bottom),
    topHover: mixColor(color, 'white', reliefDanger.topHover),
    bottomHover: color,
    light: mixColor(color, 'white', reliefDanger.light),
    edge: mixColor(color, 'black', reliefDanger.edge),
  };
}

const primaryRelief = reliefColors(colors.primary);
const dangerRelief = reliefDangerColors(colors.danger);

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
  /** Un bouton plein qui FLOTTE (la bulle de l'assistant) : le même relief, l'ombre `fab` dessous. */
  floating: {
    backgroundColor: colors.primary,
    experimental_backgroundImage: `linear-gradient(${primaryRelief.top}, ${primaryRelief.bottom})`,
    boxShadow: `inset 0 0 0 1px ${primaryRelief.edge}, inset 0 2px 0 0 ${primaryRelief.light}, ${shadow.fab}`,
  },
  danger: {
    backgroundColor: colors.danger,
    experimental_backgroundImage: `linear-gradient(${dangerRelief.top}, ${dangerRelief.bottom})`,
    boxShadow: `inset 0 0 0 1px ${dangerRelief.edge}, inset 0 2px 0 0 ${dangerRelief.light}, ${reliefDrop}`,
  },
  dangerPressed: {
    backgroundColor: dangerRelief.edge,
    experimental_backgroundImage: undefined,
    boxShadow: undefined,
  },
  outline: {
    backgroundColor: colors.bg,
    experimental_backgroundImage: `linear-gradient(${reliefOutline.top}, ${reliefOutline.bottom})`,
    boxShadow: shadow.control,
  },
  outlinePressed: {
    backgroundColor: colors.borderSoft,
    experimental_backgroundImage: undefined,
    boxShadow: shadow.controlHover,
  },
  secondary: {
    backgroundColor: colors.infoBg,
    experimental_backgroundImage: `linear-gradient(${mixColor(colors.infoBg, 'white', reliefSecondary.top)}, ${colors.infoBg})`,
    boxShadow: `inset 0 0 0 1px ${blend(colors.primary, colors.infoBg, reliefSecondary.edge)}, ${reliefDrop}`,
  },
  secondaryPressed: {
    backgroundColor: colors.infoBg,
    experimental_backgroundImage: undefined,
    boxShadow: undefined,
  },
  /** Un bouton non cliquable : la forme des autres, à plat. */
  inactive: {
    backgroundColor: colors.inactiveBg,
    experimental_backgroundImage: undefined,
    boxShadow: shadow.controlInactive,
  },
};
