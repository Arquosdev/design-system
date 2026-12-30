// Arquos design system — les couleurs.
//
// LE NUANCIER (Louis, 30/12/2026, ticket 1246t8zbzhf : « d'avoir un ensemble de couleurs propres
// avec plusieurs tons, un vrai design system professionnel »). Onze couleurs, dix tons chacune, de
// 50 (clair) à 900 (foncé). UN MÊME TON A LA MÊME CLARTÉ DANS TOUTES LES COULEURS (OKLCH) : deux
// étiquettes voisines pèsent pareil, et deux couleurs s'échangent sans perdre le contraste.
//
//   50        fond d'une étiquette de type, d'un état clos, ligne survolée ou choisie
//   100       fond d'un état, filet de tableau
//   200       bordure d'une étiquette, d'un bouton, d'un champ
//   300, 400  graphiques, repères
//   500       icônes, jauges
//   600       encre d'une étiquette, bouton plein
//   700       encre d'un état
//   800, 900  texte principal, marine
//
// Les couleurs de la marque y sont telles quelles : bleu 600, orange 300, marine = bleu 900.
// Tout ce qui suit (états, étiquettes, graphiques) se prend dans ces tons : une couleur nouvelle
// n'est jamais une valeur isolée. Seule exception, la barre marine, plus bas.

export const palette = {
  blue: {
    50: '#EEF5FE',
    100: '#DCEBFF',
    200: '#BEDAFE',
    300: '#91C1FF',
    400: '#5DA3FD',
    500: '#2C7FE4',
    600: '#0D5AB7', // core Blue : le bleu de la marque
    700: '#044A98',
    800: '#083A76',
    900: '#00295B', // core Marine : le marine des titres
  },
  indigo: {
    50: '#F2F4FF',
    100: '#E4E9FF',
    200: '#CDD5FE',
    300: '#ADB8FF',
    400: '#8B96FE',
    500: '#686FE9',
    600: '#4A4CBD',
    700: '#3C3E9C',
    800: '#2E3179',
    900: '#22245A',
  },
  purple: {
    50: '#F5F2FE',
    100: '#ECE5FF',
    200: '#DCCFFF',
    300: '#C6AEFF',
    400: '#AE88FB',
    500: '#8E60E1',
    600: '#6B3DB6',
    700: '#583296',
    800: '#442775',
    900: '#321D57',
  },
  pink: {
    50: '#FDF0F6',
    100: '#FCE1EE',
    200: '#F9C7DF',
    300: '#F2A1CA',
    400: '#E477B1',
    500: '#C64C91',
    600: '#9C296D',
    700: '#812159',
    800: '#641B44',
    900: '#4B1332',
  },
  red: {
    50: '#FEF1F0',
    100: '#FEE2E0',
    200: '#FEC8C4',
    300: '#FEA09B',
    400: '#F9716C',
    500: '#DC4041',
    600: '#AF141F',
    700: '#901218',
    800: '#701112',
    900: '#540D0C',
  },
  orange: {
    50: '#FEF2E6',
    100: '#FFE5CB',
    200: '#FFCD97',
    300: '#FFA522', // core Orange : l’orange de la marque
    400: '#EB8400',
    500: '#C56001',
    600: '#964201',
    700: '#7E3400',
    800: '#642600',
    900: '#4C1A00',
  },
  amber: {
    50: '#FDF4E0',
    100: '#F8E8C8',
    200: '#FBD17E',
    300: '#F2B106',
    400: '#D19500',
    500: '#A77606',
    600: '#7D5503',
    700: '#694501',
    800: '#533400',
    900: '#3F2600',
  },
  lime: {
    50: '#F1F7E9',
    100: '#E3EFD2',
    200: '#CAE2A9',
    300: '#A7CD6B',
    400: '#89B147',
    500: '#659003',
    600: '#486B00',
    700: '#3A5801',
    800: '#2B4500',
    900: '#1E3300',
  },
  green: {
    50: '#EBF8EF',
    100: '#D7F2DF',
    200: '#B2E6C3',
    300: '#78D59B',
    400: '#48BB79',
    500: '#049957',
    600: '#01713F',
    700: '#025D33',
    800: '#014927',
    900: '#00361B',
  },
  teal: {
    50: '#EBF7F9',
    100: '#D7EFF4',
    200: '#B2E1EC',
    300: '#78CCE0',
    400: '#21B4D1',
    500: '#078FA9',
    600: '#01697E',
    700: '#005668',
    800: '#014352',
    900: '#00323E',
  },
  grey: {
    50: '#F4F6F9',
    100: '#E8EBEF',
    200: '#CDD3DC',
    300: '#B2BBC8',
    400: '#949FB0',
    500: '#727E90',
    600: '#535F71',
    700: '#424E5F',
    800: '#313B4A',
    900: '#1F2835',
  },
  white: '#FFFFFF',
  black: '#000000',
} as const;

// Brand core — the 4 named colours from the spec.
export const core = {
  marine: palette.blue[900],
  blue: palette.blue[600],
  orange: palette.orange[300],
  white: palette.white,
} as const;

// Semantic aliases — prefer these in screen code so meaning stays decoupled
// from raw values (e.g. `colors.danger` rather than `palette.red[600]`).
export const colors = {
  // Brand
  primary: core.blue, // main interactive accent (CTAs, links, active state)
  primaryDark: palette.blue[800],
  brand: core.marine, // dominant brand surface (headers, hero blocks)
  /**
   * Le bandeau marine de myArquos : l'en-tête des écrans, sa barre repliée,
   * la barre d'état et tout ce qui s'y raccorde.
   *
   * **Plus foncé que `brand`** : Louis, le
   * 14/12/2026, « OK pour B sur web et mobile », B étant #00234F, préféré à
   * #001C40 d'abord retenu. Ce n'est pas un cran de la palette,
   * d'où la valeur écrite ici. Le pendant web est `navBg`, la même valeur.
   * `brand` ne bouge pas : il sert aussi d'encre aux titres et aux repères.
   *
   * Les encres posées dessus y gagnent : blanc 15,52 (14,30 sur `brand`), le
   * bleu pâle des surtitres #B9CCE6 9,49, et la plus faible des étiquettes
   * sombres (rouge, sur son voile) 7,49.
   */
  brandBand: '#00234F',
  /**
   * Le voile posé sur le bandeau marine : la piste des onglets segmentés et le fond de la
   * recherche de myArquos (blanc à 12 %, Louis, 13/12/2026). Sur `brandBand` il se lit #1F3C63 ;
   * l'encre qui y vit est `textOnDark`, le segment choisi est blanc à l'encre `brandBand`.
   */
  brandBandVeil: 'rgba(255,255,255,0.12)',
  /*
    PAS DE JETON `accent` ICI, ET C'EST DÉLIBÉRÉ.

    Il a existé — `core.orange`, « highlight / attention » — et il mentait :
    la couche de compatibilité shadcn définit son propre `--accent` (une
    surface de survol, #E1ECFA) puis `--color-accent: var(--accent)`, APRÈS
    cette déclaration-ci. La seconde l'emportait, si bien que toute classe
    `bg-accent` / `text-accent` / `border-accent` rendait un bleu très pâle au
    lieu de l'orange annoncé. La jauge y a perdu son arc du palier moyen —
    invisible, constaté par un retour client le 22/09/2026.

    Il faisait par ailleurs DOUBLON : `warning` porte exactement le même
    orange, sous un nom que shadcn ne dispute pas. Retiré le 22/09/2026 sur
    décision de Thomas — « supprime le jeton accent ». Pour un orange
    d'attention : `warning`. Voir MIGRATION.md.
  */

  // Status
  //
  // Chaque teinte de fond va par paire avec l'encre qui se pose dessus. Les
  // deux se lisent ensemble et se changent ensemble : `successBg` seul ne dit
  // pas quelle couleur de texte reste lisible, et c'est ainsi que le badge
  // « Conforme » a vécu à 2,77 pour 1 — sous le seuil — sans que personne le
  // voie. `scripts/check-contraste.mjs` vérifie désormais chaque paire.
  // Un état prend toujours les mêmes tons : fond 100, bordure 200, encre 700 ; en plein, 600.
  success: palette.green[600], // 6,11 sur blanc, en texte comme en fond
  successBg: palette.green[100],
  successBorder: palette.green[200],
  onSuccessBg: palette.green[700], // 6,75 sur successBg
  danger: palette.red[600], // 7,14 sur blanc
  dangerBg: palette.red[100],
  dangerBorder: palette.red[200],
  onDangerBg: palette.red[700], // 7,51 sur dangerBg
  /** Le rouge d'une JAUGE, d'une barre ou d'un point : plus vif que `danger`. Jamais un texte, ni un fond sous du texte. */
  dangerMark: palette.red[500],
  /** L'orange de la marque, en plein : une jauge, un point. Son encre est `text`. */
  warning: palette.orange[300],
  /** À faire, à surveiller : jaune, pour ne pas se confondre avec l'orange du dépannage. */
  warningBg: palette.amber[100],
  warningBorder: palette.amber[200],
  onWarningBg: palette.amber[700], // 7,08 sur warningBg
  /**
   * Un DÉPANNAGE fait, au planning : l'orange de son type. Il empruntait `warningBg`, et un
   * dépannage terminé se lisait « à surveiller ».
   */
  callBg: palette.orange[50],
  onCallBg: palette.orange[600], // 6,19 sur callBg
  infoBg: palette.blue[100],
  infoBorder: palette.blue[200],
  /*
     **L'encre d'un état sélectionné est celle de la marque.**

     Louis, le 31/08/2026 : « je veux que le bouton secondaire ait un bleu pâle
     en fond et un bleu vif, la couleur principale, celle utilisée pour le fond
     des boutons principaux, pour le texte. » L'état actif doit se lire comme
     la marque, pas comme un bleu neutre plus sombre.

     Un bleu plus sombre donnait 9,43 de contraste sur `infoBg`, `primary` en donne
     **5,49** : au-dessus du seuil AA de 4,5, en dessous de AAA. Le renoncement
     est mesuré et assumé, pas subi.

     **Ce que ce jeton emporte, parce qu'il sert à dix composants.** Sept
     portent bien un état sélectionné — la liste de navigation, la barre
     d'outils, les filtres actifs, le combobox, le select, le bouton d'icône
     doux, les pastilles de filtre. **Deux ne le portent pas** : le bandeau et
     la pastille d'information, qui changent donc d'encre eux aussi. C'est le
     prix d'une paire de teinte unique, et il vaut mieux le dire que de
     découvrir un bandeau repeint.

     **La barre de navigation principale ne le porte plus depuis le 14/12/2026** (ticket
     1246t8z9arb) : passée en marine, son entrée active est marine clair à encre blanche
     (`navBgActive`, `textOnNavActive`). L'exception vaut toujours pour le bouton secondaire et
     les listes posées sur la page (rail d'une fiche, barre d'outils, filtres).
  */
  onInfoBg: core.blue, // 5,49 sur infoBg — la couleur de la marque

  /*
     **La paire d'un contrôle NON CLIQUABLE.**

     Louis, le 01/09/2026, sur le bouton « Nouvel équipement » quand aucune
     agence n'est choisie : « il me paraît bizarre dans le format, on dirait que
     c'est un bouton qui est cliquable. Est-ce qu'il ne faudrait pas un état de
     bouton non cliquable […] en grisé ».

     Il avait raison, et la mesure le dit mieux que l'œil. L'état inactif était
     rendu par `opacity-50` sur la variante, ce qui donne :

     - bouton plein : libellé blanc sur du bleu fondu #86ADDB — **2,33 pour 1** ;
     - bouton `outline` : libellé gris fondu #AEB6BC sur blanc — **2,06 pour 1**.

     Deux fois sous le seuil de 4,5, et invisibles des deux contrôles : le
     lecteur de classes ne sait pas fondre une opacité, et axe exempte du
     contraste tout ce qui porte `disabled` ou `aria-disabled`. Personne ne
     mesurait ce texte-là.

     Un fond gris PLEIN règle les deux défauts d'un coup. Il ne ressemble à
     aucune variante active — c'est ce que Louis demande — et ses deux teintes
     sont des jetons, donc `scripts/check-contraste.mjs` les apparie à la
     source : **7 pour 1**.

     Le fond est le gris 100 et non le gris 50 : posé à côté d'un bouton blanc
     `outline`, le gris 50 ne se distingue pas du fond de page.
  */
  inactiveBg: palette.grey[100],
  onInactiveBg: palette.grey[700], // 7,07 sur inactiveBg

  // Neutrals
  bg: palette.white,
  /**
   * La surface d'un en-tête — de section, de tableau, du rail. BLANCHE depuis le 30/12/2026 : elle
   * valait #FCFDFE, un des cinq presque-blancs que l'œil ne séparait pas. Le filet fait l'en-tête.
   */
  bgSubtle: palette.white,
  /** Une ligne CHOISIE dans une liste (la note ouverte, l'agence courante) : un bleu à peine teinté, sans trait. */
  bgSelected: palette.blue[50],
  /** Une ligne SURVOLÉE dans une liste ou une carte, et le fond d'un bouton secondaire survolé. */
  bgHover: palette.grey[50],
  bgMuted: palette.grey[50],
  border: palette.grey[200],
  borderSoft: palette.grey[100], // séparateurs internes, bordures de carte
  text: palette.grey[900],
  textMuted: palette.grey[600], // 6,48 sur blanc
  /**
   * Gris le plus clair — **jamais pour du texte.** Au-dessus du seuil des éléments non textuels (3),
   * en dessous de celui du texte (4,5) : une icône, un chevron, une bordure. Pour un texte discret —
   * un compteur, une légende, une marque de réserve — prendre `textMuted`.
   */
  textSubtle: palette.grey[500],
  textOnDark: palette.white,

  /**
   * L'encre d'un TEXTE posé sur `infoBg` — un bandeau, une pastille
   * d'information, toute prose sur le bleu pâle.
   *
   * **Pourquoi elle ne peut pas être `onInfoBg`.** Ce jeton-là vaut `primary`
   * depuis l'exception du 30-31/08/2026, voulue par Louis pour que l'état actif
   * porte la couleur de la marque. L'exception est juste pour ce qu'elle vise —
   * une entrée de navigation sélectionnée, un bouton secondaire — et le
   * commentaire de `onInfoBg` prévoyait déjà son débordement : « deux [des dix
   * composants] ne le portent pas : le bandeau et la pastille d'information ».
   *
   * **Le débordement a été constaté par l'usage.** Louis, le 01/09/2026, sur le
   * bandeau « Votre session a expiré » de la page de connexion : « bizarre je
   * pensais que dans le design system le bleu indiquait le cliquable ». Un texte
   * peint dans l'encre de l'action se lit comme cliquable, et il ne l'est pas.
   *
   * **La valeur rend à la prose ce que l'exception lui avait pris** : c'est le
   * marine que la règle des paires appelait à l'origine. Mesuré sur `infoBg` :
   * **9,25**, contre 5,49 pour `primary`. AAA au lieu d'AA de justesse, et
   * franchement distinct du bleu cliquable.
   *
   * Le nom suit `textOnDark` : une encre nommée par le fond qu'elle habite.
   */
  textOnInfoBg: palette.blue[800],
  /**
   * LA BARRE DE NAVIGATION EN MARINE (Louis, 14/12/2026, ticket 1246t8z9arb : « Option 2,
   * j'adore »). Le bandeau de myArquos est marine (`EnTeteMarine.tsx`) ; la barre de gauche du web
   * prend la même couleur pour que les deux se ressemblent. **#00234F** :
   * Louis a voulu, le même soir, « une teinte un poil plus foncée sur web et mobile », puis,
   * #001C40 se lisant presque comme du noir à côté du blanc, « OK pour B ». Avant : un gris
   * presque blanc (« design-eu », 25/09/2026), l'entrée active en bleu pâle et encre de marque.
   *
   * **Les teintes sont celles de la maquette validée**, artboard « 2 · Menu marine », et le nuancier
   * du 30/12/2026 n'y touche pas : des bleus grisés pour les encres et l'entrée active, et du blanc TRANSLUCIDE pour le survol, le champ
   * et les filets. Le translucide est écrit ici déjà mélangé au marine (8 %, 14 %, 16 %, 12 %) :
   * la barre n'a qu'un fond, et un jeton opaque se mesure, là où une opacité échappe aux deux
   * contrôles de contraste.
   *
   * Les contrastes sont mesurés par `check-contraste.mjs` (au plus bas : le titre de groupe, AA).
   * Le bleu d'action, pour l'anneau du clavier, n'y faisait que 2 environ : d'où `navFocus`.
   *
   * **Une étiquette posée sur la barre est au FORMAT SOMBRE** (Louis, 14/12/2026 : « comme ce qu'on
   * a fait sur mobile […] étiquette sombre »), les `TONS_SOMBRES` de myArquos : un fond teinté
   * translucide, un filet de la même teinte, une encre pâle. Jamais le rond rouge plein.
   */
  navBg: '#00234F',
  navBgHover: '#14355D', // blanc à 8 % sur le marine
  /** L'entrée ACTIVE : marine clair, encre blanche, en gras. Défait « l'encre de la marque » du 31/08/2026 sur la barre. */
  navBgActive: '#13437D',
  navBorder: '#244268', // blanc à 14 % sur le marine : filets, séparateurs de blocs
  textOnNav: '#F5F9FD',
  textOnNavMuted: '#BFD4ED',
  /** Le titre d'un groupe de la barre (Général, Parc…), un cran plus discret que le texte secondaire. */
  textOnNavHeading: '#99B8DE',
  textOnNavActive: palette.white,
  /** Le champ posé dans la barre (la recherche du menu, celle des Paramètres) : son fond et son cadre. */
  navFieldBg: '#14355D', // blanc à 8 %
  navFieldBorder: '#29466B', // blanc à 16 %
  /** Le raccourci clavier (⌘K) dans le champ de la barre. */
  navKbdBg: '#1F3D64', // blanc à 12 %
  textOnNavKbd: '#DFEAF8',
  /** L'anneau du clavier dans la barre : le bleu d'action n'y fait que 2,15 sur le marine. */
  navFocus: '#BFD4ED',
  /** L'étiquette d'alerte posée sur la barre (le compte des tâches, des notifications) : rouge sombre de myArquos. */
  navDangerBg: '#352E4F', // rgba(239,83,80,0.22) sur le marine
  navDangerBorder: '#833D50', // rgba(239,83,80,0.55)
  textOnNavDanger: '#FFB4AE',
  /** L'orange de la marque comme MARQUEUR : trait, barre, jamais un texte. */
  brandAccent: core.orange,
  black: palette.black,

  /**
   * LES SÉRIES D'UN GRAPHIQUE (tableau de bord à composer, décision 0160).
   *
   * Six teintes, de la marine au bleu pâle, puis l'orange et le gris : la
   * maquette validée par Louis le 01/12/2026 empile ses barres en marine, bleu,
   * bleu moyen, bleu pâle. Les quatre bleus se distinguent par leur CLARTÉ, pas
   * seulement leur teinte, si bien qu'une barre empilée se lit en niveaux de
   * gris. Elles ne disent rien : le rouge reste réservé à l'alerte (`danger`).
   */
  chart1: palette.blue[900],
  chart2: palette.blue[600],
  chart3: palette.blue[400],
  chart4: palette.blue[200],
  chart5: palette.orange[300],
  chart6: palette.grey[400],
  /** La série de comparaison (N-1, la période d'avant) : un gris, en pointillé ou en barre fantôme. */
  chartComparison: palette.grey[300],
  /** Les lignes de graduation, plus douces qu'un filet de tableau. */
  chartGrid: palette.grey[100],
} as const;

/**
 * Les teintes catégorielles.
 *
 * Elles ne veulent RIEN dire. Un « Monte-charge » n'est ni bon ni mauvais : la
 * couleur sert à distinguer une valeur d'une autre d'un coup d'œil, pas à la
 * juger. C'est pour ça qu'elles vivent à part des teintes de statut : si
 * « Ascenseur » pouvait tomber en vert, une pastille verte cesserait de vouloir
 * dire « conforme ».
 *
 * Le modèle est celui des badges d'Attio (Thomas, 04/11/2026) : un fond très clair, une bordure
 * fine un cran plus soutenue, l'encre d'un ton moyen de la même teinte. Depuis le 30/12/2026, les
 * trois se prennent dans le nuancier — fond 50, bordure 200, encre 600 — au lieu de onze triplets
 * isolés : chaque teinte pèse pareil. Louis, le même jour : les étiquettes restent en plusieurs
 * couleurs, chaque type garde la sienne. Contrôlées par `scripts/check-contraste.mjs`.
 */
const tag = (ramp: { readonly 50: string; readonly 200: string; readonly 600: string }) => ({
  bg: ramp[50],
  border: ramp[200],
  ink: ramp[600],
});

export const tagPalette = {
  blue: tag(palette.blue),
  teal: tag(palette.teal),
  green: tag(palette.green),
  lime: tag(palette.lime),
  amber: tag(palette.amber),
  orange: tag(palette.orange),
  red: tag(palette.red),
  pink: tag(palette.pink),
  purple: tag(palette.purple),
  indigo: tag(palette.indigo),
  /**
   * La teinte neutre. Elle n'entre pas dans le tirage automatique : on la
   * choisit, pour une valeur qui ne doit pas ressortir (« Autre »).
   */
  slate: tag(palette.grey),
} as const;

export type TagTone = keyof typeof tagPalette;

// `slate` est hors tirage : elle se choisit, elle ne se tombe pas dessus.
export const TAG_TONES = (Object.keys(tagPalette) as TagTone[]).filter((t) => t !== 'slate');

/**
 * La teinte d'une valeur.
 *
 * Le même libellé reçoit toujours la même couleur, dans toute l'application :
 * « Ascenseur » est du même bleu dans la liste, dans la fiche et dans un
 * export d'écran. Un hachage plutôt qu'une table à tenir à jour — le
 * référentiel des types compte des dizaines de valeurs et bouge sans nous.
 */
export function tagTone(valeur: string): TagTone {
  let h = 0;
  for (let i = 0; i < valeur.length; i++) h = (h * 31 + valeur.charCodeAt(i)) | 0;
  return TAG_TONES[Math.abs(h) % TAG_TONES.length];
}

export type ColorToken = keyof typeof colors;
