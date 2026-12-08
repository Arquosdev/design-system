// Arquos design system — largeurs nommées.
//
// Trois largeurs reviennent partout, et étaient jusqu'ici écrites à la main
// dans chaque écran : la largeur d'une saisie selon ce qu'elle reçoit, et
// celle d'un panneau latéral.
//
// POURQUOI DES TOKENS. Un champ de 800 px pour y écrire « 2170 » dit au lecteur
// qu'on attend un paragraphe : la largeur porte du sens, elle se décide une
// fois. Et le panneau d'édition de la fiche équipement avait dû être élargi par
// un `w-[860px]` posé dans l'app — la règle du système interdit une valeur de
// design en dur, il fallait donc que le système la porte.
//
// Usage :
//   web      `max-w-input-short`, `w-panel-wide`, `w-panel-double` (namespace `--container-*`)
//   CSS nu   `var(--arq-width-input-short)`

export const width = {
  /** Un nombre, une date, un code — ce qui se lit d'un coup d'œil. */
  inputShort: 200,
  /** Un texte libre, un menu : assez large pour un libellé entier. */
  inputLong: 420,
  /** Une planche de mesure intercalée dans un formulaire. Assez large pour que
   *  ses repères se lisent, assez étroite pour rester une illustration : une
   *  image qui prend toute la largeur du panneau devient le sujet. */
  plate: 620,
  /** Le panneau latéral courant — une tâche annexe, quelques champs. */
  panel: 460,
  /** Le panneau qui porte un formulaire ET ce qui l'explique — une planche
   *  cotée, un tableau. En dessous, les repères A/B d'un dessin ne se lisent
   *  plus : c'est la mesure qui a fixé cette largeur. */
  panelWide: 860,
  /** Le panneau qui pose DEUX formulaires côte à côte, chacun avec ce qu'il
   *  regarde — porte cabine et porte palière, armoire et machine, chacune ses
   *  champs et ses photos. C'est la largeur de la pop-up du post-traitement
   *  qu'il remplace (back-office, 08/12/2026) ; l'écran étroit la borne. */
  panelDouble: 1400,
  /** La largeur d'un paragraphe qu'on LIT — le texte qui explique une rubrique,
   *  pas une donnée qu'on balaye. Au-delà, l'œil perd la ligne suivante en
   *  revenant à la marge ; c'est la mesure de lecture, pas une contrainte de
   *  mise en page. */
  reading: 720,
  /** Le rail de navigation d'un écran — la liste des rubriques à gauche. Assez
   *  large pour un libellé entier sur une ligne, assez étroite pour que le
   *  contenu garde la page. Le squelette de chargement doit la partager, sinon
   *  la mise en page saute à l'arrivée des données. */
  rail: 284,
  /** Le contenu d'une page de réglages, de configuration ou de compte : une
   *  seule largeur pour toutes (elles en prenaient quatre, de 760 à 1040, et la
   *  page « sautait » d'un réglage à l'autre ; audit du 11/10/2026, A5-11).
   *  Les listes et les fiches prennent toute la largeur. `PageBody` la pose. */
  page: 960,
} as const;

export type WidthToken = keyof typeof width;
