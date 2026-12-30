// Arquos design system — typographie.
// Échelle extraite de l'usage réel dans le repo mobile (juin 2026) :
//   16 (×67), 14 (×52), 12 (×28), 13 (×25), 18 (×21), 20 (×15), 15 (×14),
//   22 (×11), 11 (×8), 10 (×4), 17 (×3), 32 (×2), 28 (×1)
//
// Le `body` (16) est la taille par défaut du texte courant.
// Pour éviter le drift, NE PAS introduire de nouvelles tailles : utiliser un alias.

// DM Sans est la seule police de la marque.
//
// Web : une pile CSS classique, la graisse est choisie par `fontWeight`.
// Mobile : React Native ne synthétise pas correctement le gras sur Android — il
// faut nommer explicitement la variante chargée, d'où `fontFamilyNative`.
export const fontFamily =
  "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

/*
  UNE SEULE POLICE, DM SANS (Louis, 14/11/2026 : « arrêter d'utiliser la police DM Mono,
  n'utiliser que la police DM Sans »). Le jeton mono a été RETIRÉ, pas gardé inutilisé : un
  jeton qui existe finit par resservir. Là où des chiffres s'alignent (un numéro, un montant
  en colonne), c'est `tabular-nums` en DM Sans (`fontVariant: ['tabular-nums']` en natif).
*/

export const fontFamilyNative = {
  400: 'DMSans_400Regular',
  500: 'DMSans_500Medium',
  600: 'DMSans_600SemiBold',
  700: 'DMSans_700Bold',
  800: 'DMSans_800ExtraBold',
  900: 'DMSans_900Black',
} as const;

/*
  UN CRAN AU-DESSUS (Louis, 30/12/2026, ticket 1246t8zc0fm : « on a eu des retours
  comme quoi tout était très petit et c'est vrai […] juste un cran au-dessus »).
  L'échelle dense du 12/11/2026 (12, 13, 14, 14, 16, 18, 20, 20) remonte d'un pixel,
  deux pour le titre d'une page, et les contrôles suivent (`control.ts`). Le texte
  courant est à 15, un bouton et un champ à 13, le titre d'une rubrique à 19, le nom
  d'une fiche et le titre d'une liste à 22. `description` (14) est la ligne qui accompagne : une description d'état vide,
  un titre de groupe, un libellé de champ, une cellule de tableau.
*/
export const fontSize = {
  caption: 13,
  description: 14,
  small: 15,
  body: 15,        // ← défaut
  subhead: 17,
  title: 19,
  titleLarge: 22,
  headline: 22,
  display: 32,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// Line-height multipliers (à multiplier par fontSize). 1.4 est un bon compromis
// pour du texte courant ; 1.2 convient mieux aux titres.
export const lineHeight = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
} as const;

// Letter spacing en points (négatif = lettres plus serrées, utile pour les
// grosses tailles iOS-style).
export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1.5, // plaques en capitales
} as const;

// Combinaisons sémantiques prêtes à l'emploi. Préfère ces tokens dans le code
// applicatif (ex : `typography.body` plutôt que de recombiner les briques).
/**
 * Les combinaisons, tirées d'UNE échelle de tailles.
 *
 * Une fonction et non une constante, parce qu'il y a deux échelles : celle du
 * web, ci-dessus, et celle du téléphone (`typography.native.ts`), plus grande.
 * Les deux partagent tout le reste — graisses, interlignes, approches — et le
 * recopier ferait deux systèmes qui divergeraient au premier réglage.
 */
export function scaleFrom(fs: Record<keyof typeof fontSize, number>) {
  return {
    caption: {
      fontSize: fs.caption,
      fontWeight: fontWeight.regular,
      lineHeight: fs.caption * lineHeight.normal,
    },
    /** La légende appuyée : un compteur, une pastille, une valeur sous un libellé. */
    captionBold: {
      fontSize: fs.caption,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.caption * lineHeight.normal,
    },
    // Le titre d'une section À L'INTÉRIEUR d'un formulaire : « OUVERTURE »,
    // « FINITION ». Il range sans peser — dans un formulaire, ce qui doit
    // ressortir est le libellé du champ, pas le nom de la section qui le range.
    // S'ÉCRIT EN CAPITALES : c'est la capitale qui le fait lire comme une
    // étiquette plutôt que comme un titre, et c'est pour ça qu'il tient à
    // la taille d'une légende. Ajouter `uppercase` (web) ou `textTransform: 'uppercase'` (natif).
    // Ne pas l'employer comme titre de bloc dans une page en lecture : là, c'est
    // `bodyBold` — voir l'accordéon de la fiche équipement.
    overline: {
      fontSize: fs.caption,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.caption * lineHeight.normal,
      letterSpacing: letterSpacing.wide,
    },
    /**
     * La PLAQUE du site arquos.eu : une étiquette courte en capitales, en DM Sans
     * comme tout le reste (14/11/2026). Surtitre d'un
     * écran, en-tête de colonne, libellé d'un chiffre.
     */
    plate: {
      fontSize: fs.caption,
      fontWeight: fontWeight.medium,
      lineHeight: fs.caption * lineHeight.normal,
      letterSpacing: letterSpacing.wider,
    },
    description: {
      fontSize: fs.description,
      fontWeight: fontWeight.regular,
      lineHeight: fs.description * lineHeight.normal,
    },
    small: {
      fontSize: fs.small,
      fontWeight: fontWeight.regular,
      lineHeight: fs.small * lineHeight.normal,
    },
    /*
      Le petit texte APPUYÉ : la première colonne d'un tableau, le libellé d'une
      ligne, un nom dans une carte. Il remplace `text-small font-semibold`, la
      recombinaison la plus répandue du web (149 fois, audit du 11/10/2026).
    */
    smallBold: {
      fontSize: fs.small,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.small * lineHeight.normal,
    },
    body: {
      fontSize: fs.body,
      fontWeight: fontWeight.regular,
      lineHeight: fs.body * lineHeight.normal,
    },
    bodyMedium: {
      fontSize: fs.body,
      fontWeight: fontWeight.medium,
      lineHeight: fs.body * lineHeight.normal,
    },
    bodyBold: {
      fontSize: fs.body,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.body * lineHeight.normal,
    },
    subhead: {
      fontSize: fs.subhead,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.subhead * lineHeight.tight,
    },
    title: {
      fontSize: fs.title,
      fontWeight: fontWeight.semibold,
      lineHeight: fs.title * lineHeight.tight,
      letterSpacing: letterSpacing.tight,
    },
    titleLarge: {
      fontSize: fs.titleLarge,
      fontWeight: fontWeight.bold,
      lineHeight: fs.titleLarge * lineHeight.tight,
      letterSpacing: letterSpacing.tight,
    },
    headline: {
      fontSize: fs.headline,
      fontWeight: fontWeight.bold,
      lineHeight: fs.headline * lineHeight.tight,
      letterSpacing: letterSpacing.tight,
    },
    display: {
      fontSize: fs.display,
      fontWeight: fontWeight.bold,
      lineHeight: fs.display * lineHeight.tight,
      letterSpacing: letterSpacing.tight,
    },
  } as const;
}

export const typography = scaleFrom(fontSize);

export type TypographyToken = keyof typeof typography;
