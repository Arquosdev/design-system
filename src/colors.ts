// Arquos design system — colour palette.
// Each ramp goes from 50 (lightest) to 800 (darkest) in 9 steps.
// Core brand tokens are exposed via the `core` map and via semantic aliases
// (primary, danger, success…) so screens reference meaning rather than hex.

export const palette = {
  blue: {
    50: '#E1ECFA',
    100: '#B4D2F5',
    200: '#87B7F0',
    300: '#5A9CEC',
    400: '#2F7BCE',
    500: '#0D5AB7', // core Blue
    600: '#0A4B93',
    700: '#073B6F',
    800: '#052B4B',
  },
  marine: {
    50: '#F5F9FD',
    100: '#DFEAF8',
    200: '#BFD4ED',
    300: '#99B8DE',
    400: '#6E97C8',
    500: '#3B6DA7',
    600: '#13437D',
    700: '#00295B', // core Marine
    800: '#001C40',
  },
  orange: {
    50: '#FFF3DD',
    100: '#FFE0B0',
    200: '#FFCD84',
    300: '#FFBA58',
    400: '#FFA836',
    500: '#FFA522', // core Orange
    600: '#CC841B',
    700: '#996315',
    800: '#66420E',
  },
  green: {
    50: '#F3FCFB',
    100: '#DFF7F3',
    200: '#B6ECE3',
    300: '#85E0D1',
    400: '#59D4C0',
    500: '#2EB89A',
    600: '#17A679',
    700: '#0C7C59',
    800: '#032B1F',
  },
  red: {
    50: '#FDF7F7',
    // Éclairci le 07/10/2026 (Louis : le rouge pâle des étiquettes et des
    // alertes, « un peu trop foncé ») : #F1C0C1 pesait deux fois plus que le
    // vert et l'orange pâles qu'il côtoie.
    100: '#FCE6E6',
    200: '#EB9E9F',
    300: '#E26F71',
    400: '#DA494B',
    500: '#BE3A37',
    600: '#943124',
    700: '#5E1F17',
    800: '#2D0F0B',
  },
  grey: {
    50: '#F6F7F9',
    100: '#EAEEF1',
    200: '#C8D3DA',
    300: '#A4B5C1',
    400: '#8094A3',
    500: '#5D6D79',
    600: '#4D5B66',
    700: '#3F4950',
    800: '#232B2F',
  },
  white: '#FFFFFF',
  black: '#000000',
} as const;

// Brand core — the 4 named colours from the spec.
export const core = {
  marine: palette.marine[700],
  blue: palette.blue[500],
  orange: palette.orange[500],
  white: palette.white,
} as const;

// Semantic aliases — prefer these in screen code so meaning stays decoupled
// from raw values (e.g. `colors.danger` rather than `palette.red[500]`).
export const colors = {
  // Brand
  primary: core.blue, // main interactive accent (CTAs, links, active state)
  primaryDark: palette.blue[700],
  brand: core.marine, // dominant brand surface (headers, hero blocks)
  /**
   * Le bandeau marine de myArquos : l'en-tête des écrans, sa barre repliée,
   * la barre d'état et tout ce qui s'y raccorde.
   *
   * **Plus foncé que `brand`, entre le marine 700 et le 800** : Louis, le
   * 14/12/2026, « OK pour B sur web et mobile », B étant #00234F, préféré au
   * marine 800 (#001C40) d'abord retenu. Ce n'est pas un cran de la palette,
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
  /**
   * Le vert de la réussite — **vert 700, pas 600.**
   *
   * Le 600 (#17A679) échouait dans ses deux rôles à 3,1 pour 1 : illisible en
   * texte sur blanc, et illisible sous du texte blanc. Un token qui ne tient
   * dans aucun de ses emplois n'est pas un token.
   *
   * Le 700 donne 5,19 dans les deux sens, ce qui le met au niveau de `danger`
   * (5,45) — les deux états ont enfin le même poids.
   */
  success: palette.green[700],
  successBg: palette.green[100],
  onSuccessBg: palette.green[700], // 4,63 sur successBg
  danger: palette.red[500],
  dangerBg: palette.red[100],
  onDangerBg: palette.red[600], // 6,46 sur dangerBg (4,79 avant le 07/10/2026)
  warning: palette.orange[500],
  warningBg: palette.orange[50],
  onWarningBg: palette.orange[700], // 4,61 sur warningBg
  infoBg: palette.blue[50],
  /*
     **L'encre d'un état sélectionné est celle de la marque.**

     Louis, le 31/08/2026 : « je veux que le bouton secondaire ait un bleu pâle
     en fond et un bleu vif, la couleur principale, celle utilisée pour le fond
     des boutons principaux, pour le texte. » L'état actif doit se lire comme
     la marque, pas comme un bleu neutre plus sombre.

     `blue[700]` donnait 9,43 de contraste sur `infoBg`, `primary` en donne
     **5,56** : au-dessus du seuil AA de 4,5, en dessous de AAA. Le renoncement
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
  onInfoBg: core.blue, // 5,56 sur infoBg — la couleur de la marque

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
     source : **5,99 pour 1**.

     Le fond est le gris 100 et non le gris 50 : posé à côté d'un bouton blanc
     `outline`, le gris 50 ne se distingue pas du fond de page.
  */
  inactiveBg: palette.grey[100],
  onInactiveBg: palette.grey[600], // 5,99 sur inactiveBg

  // Neutrals
  bg: palette.white,
  /**
   * La surface d'un en-tête — de section, de tableau, du rail.
   *
   * Presque blanche, à peine tirée vers le bleu : elle détache l'en-tête de son
   * contenu sans peser. `bgMuted` (le gris 50) le faisait, et l'écran entier
   * paraissait grisé — c'est ce que la fiche actuelle emploie depuis toujours,
   * on l'écrit enfin.
   *
   * Hors des rampes : cette teinte n'est pas un échelon de gris, c'est une
   * nuance de blanc. La poser sur `grey[50]` la rendrait terne.
   */
  bgSubtle: '#FCFDFE',
  /** Une ligne CHOISIE dans une liste (la note ouverte, l'agence courante) : un bleu à peine teinté, sans trait. */
  bgSelected: '#F5F8FD',
  /** Une ligne SURVOLÉE dans une liste ou une carte, et le fond d'un bouton secondaire survolé. */
  bgHover: '#FAFBFC',
  bgMuted: palette.grey[50],
  border: palette.grey[200],
  borderSoft: palette.grey[100], // séparateurs internes, bordures de carte
  text: palette.grey[800],
  textMuted: palette.grey[500],
  /**
   * Gris le plus clair — **jamais pour du texte.**
   *
   * 3,14 pour 1 sur blanc : au-dessus du seuil des éléments non textuels (3),
   * en dessous de celui du texte (4,5). Il vaut pour une icône, un chevron, une
   * bordure. Pour un texte discret — un compteur, une légende, une marque de
   * réserve — prendre `textMuted`, qui est à 5,34.
   *
   * Vingt et un usages textuels ont été repris le 25/08/2026, dont toutes les
   * marques de réserve : WCAG les traite comme du texte, et c'est justement
   * celles qu'on croit décoratives.
   */
  textSubtle: palette.grey[400],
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
   * **9,43**, contre 5,56 pour `primary`. AAA au lieu d'AA de justesse, et
   * franchement distinct du bleu cliquable.
   *
   * Le nom suit `textOnDark` : une encre nommée par le fond qu'elle habite.
   */
  textOnInfoBg: palette.blue[700],
  /**
   * LA BARRE DE NAVIGATION EN MARINE (Louis, 14/12/2026, ticket 1246t8z9arb : « Option 2,
   * j'adore »). Le bandeau de myArquos est marine (`EnTeteMarine.tsx`) ; la barre de gauche du web
   * prend la même couleur pour que les deux se ressemblent. **#00234F, entre marine 700 et 800** :
   * Louis a voulu, le même soir, « une teinte un poil plus foncée sur web et mobile », puis, le
   * marine 800 (#001C40) se lisant presque comme du noir à côté du blanc, « OK pour B ». Avant : un gris
   * presque blanc (« design-eu », 25/09/2026), l'entrée active en bleu pâle et encre de marque.
   *
   * **Les teintes sont celles de la maquette validée**, artboard « 2 · Menu marine » : la rampe
   * `marine` pour les encres et l'entrée active, et du blanc TRANSLUCIDE pour le survol, le champ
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
  navBgActive: palette.marine[600],
  navBorder: '#244268', // blanc à 14 % sur le marine : filets, séparateurs de blocs
  textOnNav: palette.marine[50],
  textOnNavMuted: palette.marine[200],
  /** Le titre d'un groupe de la barre (Général, Parc…), un cran plus discret que le texte secondaire. */
  textOnNavHeading: palette.marine[300],
  textOnNavActive: palette.white,
  /** Le champ posé dans la barre (la recherche du menu, celle des Paramètres) : son fond et son cadre. */
  navFieldBg: '#14355D', // blanc à 8 %
  navFieldBorder: '#29466B', // blanc à 16 %
  /** Le raccourci clavier (⌘K) dans le champ de la barre. */
  navKbdBg: '#1F3D64', // blanc à 12 %
  textOnNavKbd: palette.marine[100],
  /** L'anneau du clavier dans la barre : le bleu d'action n'y fait que 2,15 sur le marine. */
  navFocus: palette.marine[200],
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
  chart1: palette.marine[700],
  chart2: palette.blue[500],
  chart3: palette.blue[300],
  chart4: palette.blue[100],
  chart5: palette.orange[500],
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
 * Dix paires, chacune un fond très clair et son encre. Toutes au-dessus de 4,6
 * pour 1 sur leur fond ET de 4,5 sur blanc — vérifiées par
 * `scripts/check-contraste.mjs`, comme les paires de statut.
 */
export const tagPalette = {
  /*
    Calquées sur les badges d'Attio (Thomas, 04/11/2026, relevé sur Refero) :
    un fond très clair, une bordure fine un cran plus soutenue, l'encre d'un
    ton moyen de la même teinte. Les encres d'Attio sont un peu plus claires :
    elles sont assombries juste assez pour passer 4,5:1 en 12 px.
  */
  blue:   { bg: '#EAF2FF', border: '#C9DDFE', ink: '#1F5BC4' },
  teal:   { bg: '#E6F6F9', border: '#BDE5EE', ink: '#11718A' },
  green:  { bg: '#E8F6EC', border: '#C3E6CD', ink: '#1F7438' },
  lime:   { bg: '#EFF6E1', border: '#D5E7B4', ink: '#4A6F12' },
  amber:  { bg: '#FFF5DC', border: '#F6DFA2', ink: '#8A5A00' },
  orange: { bg: '#FFF0E5', border: '#FBD5B8', ink: '#A44C0C' },
  red:    { bg: '#FEEDEB', border: '#F9CDC7', ink: '#B9352A' },
  pink:   { bg: '#FCEDF6', border: '#F3C9E1', ink: '#A72E76' },
  purple: { bg: '#F3EFFE', border: '#DACFFB', ink: '#6A3FCB' },
  indigo: { bg: '#EEF0FE', border: '#CFD5FB', ink: '#4141BE' },
  /**
   * La teinte neutre. Elle n'entre pas dans le tirage automatique : on la
   * choisit, pour une valeur qui ne doit pas ressortir (« Autre »).
   */
  slate:  { bg: '#F2F4F6', border: '#DDE1E6', ink: '#525E6A' },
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
