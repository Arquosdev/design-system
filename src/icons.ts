// Arquos design system — icônes.
//
// Le jeu d'icônes officiel d'Arquos est **Phosphor**. Il l'était déjà de fait :
// l'app mobile l'installe (`phosphor-react-native`, 120 fichiers), et le web
// recopiait ses tracés à la main. Ce fichier écrit enfin la règle.
//
// Phosphor se livre en deux paquets selon la plateforme. Le design system ne
// dépend d'aucun des deux : chaque app installe le sien.
//
//   web    → `@phosphor-icons/react`
//   mobile → `phosphor-react-native`
//
// Ce fichier ne contient donc aucun tracé — seulement l'échelle, les graisses,
// et le **vocabulaire** : quel dessin veut dire quoi chez Arquos.

/**
 * Tailles d'icône, en points.
 *
 * Échelle calibrée sur l'usage réel (août 2026) : 22 (×140), 18 (×115),
 * 20 (×42), 16 (×40), 24 (×34), 14 (×25), 28 (×12).
 *
 * 20 et 24 sont du bruit : ils doivent converger vers 18 et 22 au fil des
 * itérations. Ne pas introduire de nouvelle taille — prendre l'échelon voisin.
 */
export const iconSize = {
  xs: 14, // tableaux denses, texte courant
  sm: 16, // à côté d'un libellé secondaire
  md: 18, // ← défaut : boutons, entrées de liste
  lg: 22, // en-têtes, barre de navigation
  xl: 28, // écran vide, illustration légère
} as const;

/**
 * Graisses des icônes qui montrent un OBJET : un trait, et un aplat pâle de la même couleur à
 * l'intérieur, le « duotone » de Phosphor (Louis, 30/12/2026, ticket 1246t8zbzhp : « j'aurais aimé
 * mettre des icônes duotone […] modifier partout »).
 *
 * Le choix n'est pas esthétique, il est sémantique : `fill` dit que l'icône
 * *est* la chose (une pastille d'état, un onglet actif), le deux tons qu'elle
 * accompagne un texte. Un SIGNE n'est jamais en deux tons : voir `LINE_ICONS`.
 */
export const iconWeight = {
  /** Le trait courant — l'icône accompagne un libellé ou une action. */
  default: 'duotone',
  /** L'icône est elle-même l'objet : pastille d'état, onglet sélectionné. */
  active: 'fill',
  /** Décor discret, jamais porteur d'information seule. Le même deux tons : c'est sa couleur qui l'efface. */
  subtle: 'duotone',
} as const;

/**
 * Le vocabulaire d'icônes d'Arquos : un rôle métier → le dessin Phosphor.
 *
 * C'est la partie qui compte. Sans elle, deux écrans qui font la même chose
 * finissent avec deux dessins différents — c'est arrivé pour « rechercher »
 * et pour « suivant », dessinés à la main côté web alors que le mobile
 * utilisait déjà Phosphor.
 *
 * Règle : **passer par un rôle, pas par un nom de dessin.** Écrire
 * `icones.supprimer` plutôt que `Trash` laisse la possibilité de changer le
 * dessin partout d'un coup. Si le rôle manque, l'ajouter ici plutôt que
 * d'importer l'icône directement dans l'app.
 *
 * Les valeurs sont les noms exacts des composants Phosphor, identiques dans
 * les deux paquets :
 *
 *   import { MagnifyingGlass } from '@phosphor-icons/react';   // web
 *   import { MagnifyingGlass } from 'phosphor-react-native';   // mobile
 */
export const icons = {
  // -- Se déplacer ---------------------------------------------------------
  next: 'CaretRight',
  previous: 'CaretLeft',
  expand: 'CaretDown',
  collapse: 'CaretUp',
  /** Changer d'espace ou de compte : le nom affiché en ouvre d'autres (Louis, 30/12/2026). */
  switchContext: 'CaretUpDown',
  go: 'ArrowRight',
  close: 'X',

  // -- Agir ----------------------------------------------------------------
  search: 'MagnifyingGlass',
  add: 'Plus',
  /*
    Ôter UNE unité, l'inverse exact d'`add` : le « moins » d'une quantité au
    pouce (une pièce à charger, à commander, à sortir). Pas `delete`, qui jette
    la chose, ni `notApplicable`, un état cerclé. Le web et myArquos écrivaient
    un « − » tapé dans le bouton, faute de rôle (Plan de recette V2, 21/10/2026).
  */
  subtract: 'Minus',
  edit: 'PencilSimple',
  delete: 'Trash',
  download: 'DownloadSimple',
  /** Sortir de l'écran courant pour voir la chose ailleurs — un onglet neuf,
   *  une autre application. La flèche qui quitte son cadre, jamais une loupe :
   *  on ne grossit pas ce qu'on a sous les yeux, on l'ouvre autre part. */
  openExternal: 'ArrowSquareOut',
  filter: 'Sliders',
  moreActions: 'DotsThreeVertical',
  dictate: 'Microphone',
  stop: 'Stop',
  /*
    Afficher ou masquer un mot de passe. **DEUX rôles pour une seule bascule**,
    et c'est délibéré : une icône d'œil unique est ambiguë dans les deux sens —
    personne ne sait si elle décrit l'état courant ou l'action à venir. Deux
    rôles obligent l'appelant à choisir lequel il montre, et le nom dit
    l'ACTION, comme partout ailleurs dans ce vocabulaire (`delete`, `download`).

    Ajoutés le 31/08/2026 : la page de connexion de l'app Bubble porte cette
    icône depuis toujours, et l'app web la contournait par un lien « Afficher »
    faute de rôle.
  */
  revealPassword: 'Eye',
  hidePassword: 'EyeSlash',
  /*
    Déployer ou réduire la barre de navigation : DEUX rôles, comme le mot de
    passe, et le nom dit l'action à venir. Le rail du web importait ces deux
    dessins de Phosphor en direct, seul écran à le faire (Plan de recette V2,
    21/10/2026).
  */
  // UNE SEULE icône pour les deux états (Louis, 12/11/2026) : le panneau simple, sans traits.
  // L'état se dit par `aria-label` et `aria-expanded`, pas par le dessin.
  showSidebar: 'SidebarSimple',
  hideSidebar: 'SidebarSimple',
  /** La colonne de DROITE d'une fiche : le même panneau, en miroir (la barre à droite). */
  sidebarRight: 'SidebarSimple',
  /*
    **RÉGLER quelque chose, et c'est différent de le FILTRER.**

    `filter` porte déjà `Sliders`, qui est le glyphe des réglages chez Phosphor
    autant que celui des filtres — mais un filtre agit sur ce qu'on REGARDE, un
    réglage sur ce qui le COMMANDE. Les deux se croisent sur le même écran :
    l'en-tête de la liste des contrats porte « Configuration » pendant que sa
    barre d'outils porte le filtre, et deux boutons au même dessin auraient
    annoncé la même chose.

    Ajouté le 01/09/2026 à la demande de Louis, qui voulait « un bouton actif
    avec une icône, un truc qui symbolise la configuration » et n'en trouvait
    aucun : les soixante-dix rôles couvraient les objets, les états et les gestes
    de liste, jamais le réglage d'un écran.
  */
  settings: 'GearSix',
  // Ce qui est arrivé et demande l'attention (Louis, 07/10/2026 : la page
  // Notifications du rail).
  notification: 'Bell',
  // Un rapport : des chiffres mis en graphique (Louis, 07/10/2026 : l'entrée
  // Rapports portait la même icône que le Tableau de bord).
  report: 'ChartLineUp',
  /** Le Tableau de bord : quatre carrés (Louis, 30/12/2026). L'aplat du graphique se lisait comme
      « un truc bizarre derrière ». */
  dashboard: 'SquaresFour',

  // -- Dire un état --------------------------------------------------------
  compliant: 'CheckCircle',
  check: 'Check', // la coche nue d'une case, sans son cercle
  discrepancy: 'Warning',
  blocking: 'WarningOctagon',
  warning: 'WarningCircle',
  info: 'Info',
  notApplicable: 'MinusCircle',
  offline: 'WifiSlash',
  sync: 'Lightning',
  syncPaused: 'LightningSlash',

  // -- Photos --------------------------------------------------------------
  photo: 'ImageSquare',
  photos: 'Images',
  takePhoto: 'Camera',
  photoUnavailable: 'CameraSlash',
  switchCamera: 'CameraRotate',

  // -- Composer un tableau -------------------------------------------------
  columns: 'Columns',
  reorder: 'DotsSixVertical',
  sortNeutral: 'ArrowsDownUp',
  lock: 'LockSimple',
  bookmark: 'BookmarkSimple',
  list: 'Rows',
  map: 'MapTrifold',
  pdf: 'FilePdf',
  csv: 'FileCsv',
  /** Un classeur Excel (.xlsx), le premier des trois formats d'export (ticket 1246t8z8pza). */
  excel: 'FileXls',

  // -- Le métier -----------------------------------------------------------
  document: 'FileText',
  tag: 'Tag',
  safety: 'ShieldCheck',
  maintenance: 'Wrench',
  measure: 'Ruler',
  /** Le visage de l'assistant, deux yeux dans un cercle en deux tons, dessiné ici (components/face) ; une
   *  constellation de points auparavant (Louis, 30/12/2026, ticket 1246t8zc0bx). */
  aiAssist: 'AssistantFace',
  /** Un agent qui travaille seul (la bibliothèque d'agents). Un petit robot, pour ne plus le
   *  confondre avec l'assistant à qui l'on parle (Louis, 30/12/2026, ticket 1246t8zbqzc). */
  aiAgent: 'Robot',
  /** Une valeur que l'écran SAIT calculer — la course d'une gaine, tirée de
   *  trois hauteurs ou de la somme des entre-niveaux. Le rôle dit « je peux la
   *  calculer pour toi », jamais « voici une calculatrice ». */
  calculate: 'Calculator',
  /*
    REFAIRE un calcul à la demande (Louis : « Recalculer le chiffrage » sur la
    fiche Contrat). Deux flèches qui tournent, et pas `sync` : l'éclair promet
    l'automatique là où ce geste est justement explicite. Ajouté le 10/10/2026
    (manque 5 du web).
  */
  recalculate: 'ArrowsClockwise',
  /*
    Couper un objet en deux (« Scinder l'affaire »). Une flèche qui se sépare,
    et pas `columns` : un rectangle coupé en deux est une mise en page, pas un
    geste. Ajouté le 10/10/2026 (manque 4 du web).
  */
  split: 'ArrowsSplit',
  /*
    Réunir deux objets en un seul (« Fusionner l'équipement », deux fiches d'un
    même appareil). Deux flèches qui se rejoignent : l'exact contraire de
    `split`, et c'est voulu — les deux gestes se lisent l'un par rapport à
    l'autre. Ni `sync`, dont l'éclair promet l'automatique, ni `copy`, qui
    DOUBLE là où la fusion réduit. Ajouté le 13/11/2026 (manque 14 du web).
  */
  merge: 'ArrowsMerge',
  /*
    Ressortir ce qu'on avait retiré : un fournisseur remis dans la base, une
    conversation sortie des archives. L'inverse exact d'`archive` — la même
    boîte, une flèche qui en sort — là où l'entrée de menu empruntait
    `archive`, qui disait le geste contraire. Ajouté le 10/10/2026 (manque 10).
  */
  restore: 'BoxArrowUp',

  // -- Les objets du produit -----------------------------------------------
  //
  // La navigation d'un produit qui porte douze objets a besoin d'une icône par
  // objet : c'est elle qu'on vise du coin de l'œil, et c'est la seule chose qui
  // reste quand le rail est réduit. Le vocabulaire n'en avait aucune, et l'app
  // web posait des classes Phosphor à la main — exactement la dérive que ce
  // fichier existe pour empêcher.
  //
  // Un rôle par objet, même quand deux partagent un dessin : « secteur » et
  // « carte » sont la même carte dépliée aujourd'hui, et rien n'oblige à ce
  // qu'ils le restent. Passer par le rôle laisse la possibilité de les séparer
  // sans toucher aux écrans.
  survey: 'ClipboardText',
  equipment: 'Elevator',
  building: 'Buildings',
  client: 'Briefcase',
  contact: 'User',
  supplier: 'Truck',
  /** Une zone dessinée sur la carte : le polygone, pas la carte elle-même (`map`). */
  sector: 'Polygon',
  // Un casque : la clé est déjà la maintenance (06/10/2026).
  technician: 'HardHat',
  deal: 'Handshake',
  /** Le contrat : un document à sceau (Louis, 12/11/2026, la signature ne plaisait pas). */
  contract: 'Certificate',
  /** Une proposition de contrat. `document` n'a que son coin plié de teinté : ses deux tons ne se voyaient
      pas dans la barre de navigation (Louis, 30/12/2026). Le parchemin a le corps teinté. */
  contractProposal: 'Scroll',
  /** Le devis : le bloc-notes du chiffrage ; le reçu est passé à la facturation (12/11/2026). */
  quote: 'Notepad',
  /** La facturation (l'entrée de navigation) : des pièces de monnaie (Louis, 12/11/2026, après la calculette et le reçu). */
  billing: 'Coins',
  /** Les devis de PIÈCES (Maintenance) : la caisse à outils, distincte du devis de travaux (`quote`). */
  partQuote: 'Toolbox',
  /** « À faire » : une liste cochée, distincte du calendrier du Planning (12/11/2026). */
  todo: 'ListChecks',
  /** « Mon travail » : une case cochée, dont les deux tons se voient, à la différence de la liste de `todo` (Louis, 30/12/2026). */
  myWork: 'CheckSquare',
  /** L'ordre de service (web, 09/12/2026) : un tournevis, distinct de la clé de la visite (`maintenance`), de la caisse des devis de pièces et de la liste cochée des Tâches (Louis : « on a déjà la même icône pour les tâches »). */
  serviceOrder: 'Screwdriver',
  /** Les deux stores où s'installe l'application mobile (page myArquos, 12/11/2026). */
  appStore: 'AppleLogo',
  playStore: 'GooglePlayLogo',
  // La facture (0155 du POC GMAO) : un papier au bas dentelé, distinct du devis. `Receipt` et non `Invoice`,
  // dont le glyphe porte un dollar et une grille illisibles à 18 px (Louis, 17/12/2026, ticket 1246t8z9pvy).
  invoice: 'Receipt',
  // Trois entrées de navigation qui ne sont pas des objets : une campagne de
  // relevés, un import de données, une sollicitation envoyée à un fournisseur.
  campaign: 'Crosshair',
  import: 'UploadSimple',
  request: 'PaperPlaneTilt',

  /*
    Ajoutés le 22/09/2026 pour myArquos : ses onglets, son profil et ses états
    vides importaient Phosphor directement dans l'écran. Les objets qu'ils
    dessinaient existaient déjà ici (`equipment`, `survey`, `building`…) ; ne
    manquaient que ces six-là.
  */
  user: 'UserCircle',
  // Ajoutés le 25/09/2026 (design-eu) : les actions rapides d'une fiche contact
  // appelaient et écrivaient derrière une silhouette et un maillon.
  phone: 'Phone',
  /*
    La TÉLÉALARME, l'appareil de la cabine qui appelle le centre d'écoute.
    Elle empruntait `phone`, comme les Appels, et les deux entrées se suivaient
    dans le rail de la Maintenance avec le même combiné : le combiné dit l'appel
    REÇU, la sirène dit l'appareil d'alerte. Ajouté le 10/10/2026 (manque 13).
  */
  emergencyPhone: 'Siren',
  // L'application de terrain, myArquos : la page qui la fait installer (12/10/2026).
  mobileApp: 'DeviceMobile',
  // Les fiches récentes de la palette ⌘K (design-eu).
  recent: 'ClockCounterClockwise',
  /** Le planning des visites : le calendrier de la semaine. Pas `recent`, qui dit
   *  « historique », ni `today`, la journée d'un technicien. */
  planning: 'CalendarDots',
  /** Le temps qui reste avant une échéance : le délai garanti d'une panne, au
   *  téléphone. Pas `recent`, dont la flèche arrière se lit « historique »
   *  (recette de Thomas, 21/10/2026). */
  deadline: 'Timer',
  /** Sortir une pièce du stock (le véhicule du technicien) pour la poser : la boîte
   *  d'où sort une flèche (recette de Thomas, 21/10/2026). Pas `BoxArrowUp`, qui
   *  dit déjà `restore`. */
  stockOut: 'Export',
  email: 'EnvelopeSimple',
  conversation: 'ChatCircleDots',
  copy: 'Copy',
  folder: 'Folder',
  /*
    DÉPOSER UNE VERSION NEUVE d'un document déjà là (« Nouvelle version », sur
    une notice ou un plan d'équipement). Un fichier et une flèche qui monte :
    c'est le document qui change, pas la page. Pas `import`, qui NOMME l'écran
    des imports de données, ni `add`, qui en ajouterait un second à côté.
    Ajouté le 13/11/2026.
  */
  newVersion: 'FileArrowUp',
  /*
    RANGER AILLEURS (« Déplacer », un document vers une autre rubrique). Le
    dossier OUVERT, celui qui reçoit ; `folder` fermé dit l'objet dossier
    lui-même, et un rôle qui nomme une chose ne dit pas un geste.
    Ajouté le 13/11/2026.
  */
  moveTo: 'FolderOpen',
  archive: 'Archive',
  /*
    Sortir de son compte. Le profil de myArquos importait `SignOut` de Phosphor
    directement, et la refonte l'avait replié sur `close` — une croix. Or une
    croix FERME ce qu'on regarde ; elle ne sort pas d'un compte. C'est la faute
    que le rôle `settings` a corrigée en son temps : un glyphe qui va n'est pas
    un rôle qui dit.
  */
  signOut: 'SignOut',
  /*
    L'assistant d'Arquos (09/10/2026, à la demande de Louis : « il faut que cet
    assistant soit la fonctionnalité wahou ») : envoyer un message, agrandir ou
    réduire le panneau, et repartir d'une conversation neuve. Envoyer est un
    avion en papier, comme dans myArquos depuis ses débuts : la flèche vers le
    haut de ChatGPT et de Claude ne plaisait pas à Louis (09/10/2026), et les
    deux applications disent le même geste avec le même dessin.
  */
  send: 'PaperPlaneRight',
  maximize: 'ArrowsOutSimple',
  minimize: 'ArrowsInSimple',
  newConversation: 'NotePencil',
  /** L'avis sur une réponse de l'assistant (Louis, 10/10/2026), comme chez Claude,
   *  ChatGPT et Gemini : utile, pas utile. */
  thumbsUp: 'ThumbsUp',
  thumbsDown: 'ThumbsDown',
  /** Revenir au bas d'un fil qu'on a remonté : une flèche, pas un chevron, parce
   *  qu'on DESCEND d'un coup, on ne déplie rien. */
  scrollDown: 'ArrowDown',
  /** L'aide d'Arquos (Louis, 11/10/2026) : « Aide et support » dans le rail,
   *  l'aide de myArquos dans le Profil. Le point d'interrogation, que tout le
   *  monde lit comme « comment faire ? ». */
  help: 'Question',
  /** La documentation technique (manuels) : le livre ouvert, le même dans le
   *  rail du web et la barre d'onglets de myArquos (Louis, 11/10/2026). */
  documentation: 'BookOpenText',
  /** La journée du technicien (onglet « Journée » de myArquos) : le calendrier coché,
   *  ce qui est à faire aujourd'hui. Pas `fieldDate`, qui dit la NATURE d'une colonne. */
  today: 'CalendarCheck',
  /** Imprimer ou produire le document papier d'un objet (le rapport d'un relevé). */
  print: 'Printer',
  /** Revenir au début d'un parcours (le sommaire d'un formulaire de relevé). */
  home: 'House',
  /** La note donnée à un relevé ou à une intervention (satisfaction). */
  rating: 'Star',
  /** Se recentrer sur sa position, sur une carte : la flèche de navigation d'iOS
   *  et de Google Maps. Pas `fieldPlace` (l'épingle), qui dit un LIEU (A4-09). */
  locateMe: 'NavigationArrow',

  // Ajoutés le 11/10/2026 pour myArquos (audit A5-09) : ses écrans importaient
  // encore ces dessins de Phosphor directement.
  /** REGARDER une chose en grand (« Voir la photo »). Le même œil que
   *  `revealPassword`, pour un autre sens : on ouvre, on ne dévoile pas. */
  view: 'Eye',
  /** Agrandir ce qu'on a sous les yeux (une page de manuel, une photo). */
  zoomIn: 'MagnifyingGlassPlus',
  /** Écouter un texte lu à voix haute (la réponse de l'assistant). */
  listen: 'SpeakerHigh',
  /** Lire un enregistrement (une note vocale). */
  play: 'Play',
  /** Mettre en pause un enregistrement qu'on écoute. */
  pause: 'Pause',
  /** Le flash de l'appareil photo, allumé ou automatique. Le même éclair que
   *  `sync`, pour un autre sens : l'appareil, pas la synchronisation. */
  flash: 'Lightning',
  /** Le flash de l'appareil photo, éteint. */
  flashOff: 'LightningSlash',
  /** Défaire un marquage qu'on vient de poser (« Annuler le marquage non prenable »). */
  undo: 'ArrowCounterClockwise',
  /** Une attente en cours. Immobile : c'est l'appelant qui le fait tourner. */
  loading: 'Spinner',
  /** Pas encore commencé : le cercle vide d'un point ou d'une zone sans réponse. */
  pending: 'Circle',
  /** Commencé, pas fini : une zone dont une partie des points a sa réponse. */
  partial: 'CircleHalf',
  /** Une zone basse de l'équipement, dans le formulaire de relevé : la cuvette, la gaine. */
  zoneBottom: 'ArrowLineDown',
  /** Une zone haute de l'équipement, dans le formulaire de relevé : le toit de cabine. */
  zoneTop: 'ArrowLineUp',
  /** Une porte et ce qui la tient, dans le formulaire de relevé : le palier, la gâche. */
  door: 'DoorOpen',
  /** La seconde face d'un équipement à deux accès (« Face 2 »). Le dessin de
   *  `copy`, pour un autre sens : le double d'une face, pas le geste de copier. */
  secondEntrance: 'Copy',
  /** L'intérieur de la cabine, dans le formulaire de relevé (« En cabine »). */
  cabin: 'Elevator',
  /** Un ensemble mécanique, dans le formulaire de relevé : le moteur, le local poulie.
   *  Pas `settings`, qui dit RÉGLER un écran. */
  mechanism: 'Gear',
  /** Les commandes d'un composant (« Platine de commande »). Le dessin de
   *  `filter`, pour un autre sens : ce qui commande l'équipement, pas la liste. */
  controls: 'Sliders',
  /** Montrer les champs vides d'une fiche (« Tout afficher », 09/12/2026). L'œil de
   *  `view`, pour un autre sens : on fait paraître ce qui manque, on n'agrandit rien. */
  showEmpty: 'Eye',
  /** Les remasquer (« Masquer les vides »). L'œil barré de `hidePassword`, pour un autre sens. */
  hideEmpty: 'EyeSlash',

  // -- La nature d'une colonne ---------------------------------------------
  //
  // Un tableau du produit peut proposer près de cinq cents colonnes, presque
  // toutes techniques. L'icône de l'en-tête dit ce qu'on va lire avant même
  // d'avoir lu : « Course » avec une règle est une mesure, « Marque machine »
  // avec un A est du texte. C'est ce que fait Attio, et c'est ce qui manque
  // quand une liste n'est qu'une grille de gris.
  fieldText: 'TextAa',
  fieldNumber: 'Hash',
  fieldDate: 'Calendar',
  fieldChoice: 'CaretCircleDown',
  fieldLink: 'LinkSimple',
  fieldPerson: 'User',
  fieldGauge: 'ChartBar',
  fieldPlace: 'MapPin',
  fieldYesNo: 'ToggleLeft',
} as const;

/**
 * **Les SIGNES se dessinent d'un simple trait, jamais en deux tons** (Louis, 28/12/2026 : « le
 * plus, ce format duotone est affreux »). Une flèche, un chevron, un plus n'ont pas d'intérieur :
 * l'aplat pâle s'y voit comme une tache derrière le signe. Le deux tons reste aux objets : une
 * enveloppe, un dossier, un ascenseur.
 *
 * Un dessin ajouté à `icons` qui n'a pas de surface à remplir s'ajoute ici.
 * `scripts/check-icones.mjs` refuse un signe oublié (flèche, chevron, points…).
 */
export const LINE_ICONS: readonly IconName[] = [
  // Se déplacer, ouvrir, fermer
  'CaretRight', 'CaretLeft', 'CaretDown', 'CaretUp', 'CaretUpDown', 'CaretCircleDown',
  'ArrowRight', 'ArrowDown', 'ArrowSquareOut', 'ArrowLineDown', 'ArrowLineUp',
  'ArrowsOutSimple', 'ArrowsInSimple', 'X', 'SignOut',
  // Agir
  'Plus', 'Minus', 'Check', 'MagnifyingGlass', 'MagnifyingGlassPlus', 'Sliders',
  'DotsThreeVertical', 'DotsSixVertical', 'DownloadSimple', 'UploadSimple', 'Export',
  'ArrowsClockwise', 'ArrowCounterClockwise', 'ClockCounterClockwise', 'ArrowsSplit', 'ArrowsMerge',
  // Composer une liste, dire la nature d'une colonne
  'ArrowsDownUp', 'Columns', 'Rows', 'ListChecks', 'TextAa', 'Hash', 'LinkSimple',
  // Le cercle VIDE de « pas commencé » et la roue d'attente : remplis, ils diraient autre chose.
  'Circle', 'Spinner',
];

const LINE_ICON_SET: ReadonlySet<string> = new Set(LINE_ICONS);

/**
 * Une icône jusqu'à `lg` a besoin d'un trait renforcé : à 14 px, celui du deux tons fait
 * moins d'un pixel et pâlit sur un fond clair. `md` en est : un bouton, un en-tête de tableau ou
 * une barre d'outils ramènent à 14 px l'icône qu'on leur donne sans taille. `lg` en est
 * aussi : c'est la barre du bas de myArquos, à côté d'un onglet choisi, plein. Seule la grande
 * icône d'un écran vide (`xl`) s'en passe. `subtle` garde le trait courant à toute taille (le menu
 * marine).
 */
const reinforced = (size: IconSizeToken, weight: IconWeightToken) =>
  weight === 'default' && size !== 'xl';

/**
 * Le renfort du trait d'un dessin en deux tons, dans la grille de 256 de Phosphor : 16 + 4,
 * à mi-chemin du gras (24), que Phosphor ne propose pas en deux tons. 0 : pas de renfort.
 */
export const duotoneStroke = (size: IconSizeToken, weight: IconWeightToken): 0 | 4 =>
  reinforced(size, weight) ? 4 : 0;

/**
 * La graisse Phosphor d'une icône, décidée ICI pour le web et le mobile. Un objet suit
 * `iconWeight`. Un signe reste au trait, épais comme avant les deux tons, courant en `subtle`.
 * Jamais plein : le « + » plein de Phosphor est un
 * carré percé.
 */
export function glyphWeight(
  role: IconRole,
  _size: IconSizeToken,
  weight: IconWeightToken,
): 'bold' | 'regular' | (typeof iconWeight)[IconWeightToken] {
  if (!LINE_ICON_SET.has(icons[role])) return iconWeight[weight];
  return weight === 'subtle' ? 'regular' : 'bold';
}

/** Le renfort du trait d'un RÔLE : celui du deux tons (`duotoneStroke`), aucun pour un signe. */
export function glyphStroke(role: IconRole, size: IconSizeToken, weight: IconWeightToken): 0 | 4 {
  if (LINE_ICON_SET.has(icons[role])) return 0;
  return duotoneStroke(size, weight);
}

export type IconSizeToken = keyof typeof iconSize;
export type IconWeightToken = keyof typeof iconWeight;
/** Un rôle du vocabulaire — `'delete'`, `'discrepancy'`… */
export type IconRole = keyof typeof icons;
/** Le nom Phosphor correspondant — `'Trash'`, `'Warning'`… */
export type IconName = (typeof icons)[IconRole];
