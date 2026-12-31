'use client';

import * as React from 'react';

import { Checkbox } from '../checkbox/checkbox.web';
import { Icon } from '../icon/icon.web';
import type { IconRole } from '../../src/icons';
import { cn } from '../_lib/cn';
import { TABLE_HEAD } from '../_lib/table-head';
import { IDENTIFIER } from '../_lib/identifier';
import { QUIET_LINK } from '../_lib/quiet-link';
import { RowActions, type RowAction } from './row-actions.web';
import {
  compare,
  decalageEntete,
  selectionLabel,
  nextSort,
  twoLines,
  type SortState,
} from './record-table.logic';

export interface RecordColumn<T> {
  id: string;
  header: string;
  /** Ce qui s'affiche dans la cellule. */
  render: (row: T) => React.ReactNode;
  /** Ce sur quoi on trie, quand ce n'est pas ce qui s'affiche. */
  value?: (row: T) => string | number | null | undefined;
  /** Largeur minimale, en CSS. Sans elle, la colonne suit son contenu. */
  width?: string;
  /** Aligne à droite et met les chiffres à chasse fixe. */
  numeric?: boolean;
  sortable?: boolean;
  /**
   * La nature de ce qu'on va lire, dite par une icône dans l'en-tête.
   *
   * Un tableau du produit peut proposer près de cinq cents colonnes, presque
   * toutes techniques : « Course » avec une règle est une mesure, « Marque
   * machine » avec un A est du texte. On le sait avant d'avoir lu la première
   * cellule. Les rôles `field*` sont là pour ça.
   */
  icon?: IconRole;
  /**
   * Montrée sur la carte d'une ligne, sur un téléphone (sous 640 px, une ligne
   * devient une carte : l'identité, puis deux colonnes au plus). Sans aucune
   * colonne marquée, ce sont les deux premières.
   */
  phone?: boolean;
  /**
   * Ce que la colonne mesure, en infobulle sur son en-tête : un chiffre dont le
   * nom ne dit pas comment il se calcule (« Taux de connaissance », une moyenne
   * de photos prises). Une phrase ; l'en-tête, lui, reste un nom.
   */
  hint?: string;
  /**
   * La colonne prend la largeur libre du tableau (une colonne de texte long : lieu,
   * constat, adresse), sur une ligne, tronquée avec son info-bulle (Louis, 12/11/2026,
   * « Une page de travail »). Une seule par tableau ; les autres restent au plus juste.
   * Sans effet quand les largeurs sont réglées à la main.
   */
  grow?: boolean;
  /**
   * L'OBJET LIÉ d'une cellule mène à sa fiche (Louis, 09/12/2026, ticket 1246t8z8naf) :
   * l'équipement d'un dépannage, l'immeuble d'un équipement, le client d'une affaire. La
   * cellule devient un lien DISCRET (`QUIET_LINK`) : la couleur de son texte, le soulignement
   * au survol, l'anneau au clavier. Son clic ne remonte pas à la ligne, qui ne s'ouvre donc
   * pas ; un clic à côté l'ouvre comme avant. `null` ou une cellule vide : pas de lien.
   * Le lien se dessine avec `link` (le `Link` du routeur), un `<a>` à défaut.
   */
  href?: (row: T) => string | null | undefined;
}

/**
 * Le contenu d'une cellule qui prend la largeur libre : il ne pousse pas la colonne, il s'y tronque.
 *
 * IL NE SE COUPE QUE SUR LE CÔTÉ (Louis, 14/12/2026, ticket 1246t8z9apx : « Bug ici de tag »,
 * sur les Modules des Droits). La boîte a la hauteur d'UNE ligne de texte (18,2 px) et une
 * étiquette en fait 22 : en `overflow: hidden`, elle perdait ses 4 px du bas, bordure comprise,
 * et une liste d'étiquettes qui passait à la ligne y cachait tout ce qui suivait la première.
 * Le contenu se rogne donc en `overflow-x: clip` seul (le haut et le bas débordent dans le
 * retrait de la cellule, la hauteur d'une ligne ne bouge pas), il se centre sur la ligne, et
 * rien n'y passe à la ligne (`flex-nowrap` sur ce qu'il contient). Mesuré au rendu dans le web,
 * `tests/etiquettes-entieres.spec.ts`.
 *
 * SA LARGEUR MINIMALE EST DE 144 px, 192 avant : c'est elle qui cède quand la place manque. Depuis
 * que les textes sont un cran plus grands (30/12/2026), les tableaux d'une affaire dépassaient la
 * zone de 23 et 41 px à 1440 px, volet ouvert. `tests/affaire-fournisseurs.spec.ts` le mesure.
 */
function Libre({ titre, children }: { titre?: string; children: React.ReactNode }) {
  return (
    <span className="relative block h-[1lh] min-w-36 max-sm:static max-sm:h-auto max-sm:min-w-0">
      <span
        title={titre}
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-x-clip overflow-y-visible text-left text-ellipsis whitespace-nowrap [&_*]:flex-nowrap max-sm:static max-sm:translate-y-0 max-sm:truncate"
      >
        {children}
      </span>
    </span>
  );
}

/** Le texte d'une info-bulle : la valeur de tri, ou le rendu quand il n'est que du texte. */
const texteDe = (valeur: unknown, rendu: React.ReactNode): string | undefined =>
  typeof valeur === 'string' && valeur ? valeur
    : typeof valeur === 'number' ? String(valeur)
      : typeof rendu === 'string' || typeof rendu === 'number' ? String(rendu) : undefined;

/**
 * Une identité coupée (« … ») se lit en entier au survol (Louis, 13/11/2026). Le titre ne se pose que si le texte déborde vraiment :
 * une info-bulle qui répète ce qu'on lit déjà est du bruit.
 */
const titreSiCoupe = (e: React.MouseEvent<HTMLElement>) => {
  const el = e.currentTarget;
  if (el.scrollWidth > el.clientWidth + 1) el.title = (el.textContent ?? '').trim();
  else el.removeAttribute('title');
};

export interface TwoLineCellProps {
  /** Ce qui se lit en premier : le nom d'un immeuble. */
  primary?: React.ReactNode;
  /** Ce qui le précise, dessous, plus petit et en gris : son adresse. */
  secondary?: React.ReactNode;
  className?: string;
}

/**
 * UNE CELLULE À DEUX LIGNES, reprise de la colonne Immeuble de la liste Équipements (Louis, 09/12/2026, ticket 1246t8z8nad : « pour immeuble, il faut
 * toujours le champ primaire + secondaire, à savoir le nom de l'immeuble et l'adresse »). La
 * première à l'encre de la ligne, la seconde en `text-caption` grise ; chacune sur une ligne,
 * tronquée, entière au survol. Un premier absent cède sa place au second (`twoLines`) : un
 * immeuble sans nom montre son adresse, et rien dessous. Pour `RecordTable` et `SectionTable`.
 */
export function TwoLineCell({ primary, secondary, className }: TwoLineCellProps) {
  const [haut, bas] = twoLines<React.ReactNode>(primary, secondary);
  if (haut === null) return null;
  return (
    <span data-slot="two-line-cell" className={cn('flex max-w-60 min-w-0 flex-col text-left', className)}>
      <span className="truncate" onMouseEnter={titreSiCoupe}>{haut}</span>
      {bas === null ? null : (
        <span data-slot="two-line-cell-secondary" className="truncate text-caption text-text-muted" onMouseEnter={titreSiCoupe}>{bas}</span>
      )}
    </span>
  );
}

export interface RecordTableProps<T> {
  rows: readonly T[];
  columns: readonly RecordColumn<T>[];
  rowKey: (row: T) => string;
  /**
   * La colonne qui nomme la ligne. Elle reste visible au défilement
   * horizontal : sans elle, on ne sait plus de quelle ligne on lit les valeurs.
   */
  identity: {
    /**
     * @deprecated Ignoré : toute identité, code ou nom, s'écrit de même (`IDENTIFIER`, Louis,
     * 13/11/2026). Accepté pour ne pas casser un appelant qui le passe encore.
     */
    mono?: boolean;
    header: string;
    render: (row: T) => React.ReactNode;
    value?: (row: T) => string | number;
    /**
     * Comment la ligne se nomme pour un lecteur d'écran (« Sélectionner EE-L1-001,
     * 20 oct. »), quand la valeur de tri ne la désigne pas : une date ne dit pas
     * quelle visite on coche. À défaut, la valeur de tri.
     */
    label?: (row: T) => string;
    /** La nature de la colonne d'identité, comme pour les autres. */
    icon?: IconRole;
    /** L'identité prend la largeur libre (le nom d'une affaire) : voir `RecordColumn.grow`. */
    grow?: boolean;
  };
  /** Ouvrir un enregistrement. Sans lui, l'identité ne devient pas cliquable. */
  onOpen?: (row: T) => void;
  /** Sélection multiple. Sans elle, pas de colonne de cases. */
  selection?: {
    values: ReadonlySet<string>;
    onChange: (values: Set<string>) => void;
    /** Le singulier de ce qui est listé, pour le décompte : « équipement ». */
    name: string;
    plural?: string;
    /** Le genre de ce qui est listé : « 3 affaires sélectionnéEs ». */
    feminine?: boolean;
  };
  sort?: {
    state: SortState | null;
    onChange: (state: SortState | null) => void;
  };
  /** Ce qui s'affiche quand il n'y a aucune ligne. Un `EmptyState`, en général. */
  empty?: React.ReactNode;
  /**
   * Les largeurs réglées à la main, par identifiant de colonne, en pixels.
   *
   * Le composant ne les retient pas : elles appartiennent à l'écran, qui sait
   * où les ranger — dans l'URL, dans une vue enregistrée. Un tableau qui
   * oublierait ses largeurs à chaque changement de page n'aurait rien réglé.
   */
  widths?: Record<string, number>;
  onWidths?: (w: Record<string, number>) => void;
  /**
   * La hauteur des lignes. `standard` pour une liste qu'on parcourt pour ouvrir
   * un enregistrement ; `compact` pour une table qu'on LIT d'un bout à l'autre,
   * longue et à une valeur par cellule — un barème de 78 lignes faisait près de
   * 4 000 pixels en `standard` (mesuré le 07/09/2026).
   */
  density?: RecordTableDensity;
  /**
   * Le détail d'une ligne, qui se déplie SOUS elle, sur toute la largeur : les
   * données du prix d'un équipement dans une affaire. Une ligne dont le détail
   * rend `null` ne se déplie pas. Un chevron, devant l'identité, ouvre et ferme.
   */
  detail?: (row: T) => React.ReactNode;
  /**
   * Une bande avant chaque groupe de lignes qui se suivent : l'année des
   * relevés d'un équipement. Les lignes doivent arriver déjà rangées.
   */
  group?: (row: T) => string;
  /**
   * Ce que la bande montre à la place de son seul nom : une poignée devant lui, une étiquette. Le
   * groupe, lui, reste ce que `group` rend. `row` est la première ligne de la bande.
   */
  groupContent?: (group: string, row: T) => React.ReactNode;
  /**
   * LES GESTES D'UNE BANDE (Louis, 22/12/2026 : monter et descendre un composant entier d'un devis) :
   * dessinés comme ceux d'une ligne (`RowActions`), au bout de la bande. Aucun geste : une liste vide.
   */
  groupActions?: (group: string, row: T) => readonly RowAction[];
  /** La ligne choisie (sa clé) : fond d'information et filet bleu à gauche. */
  activeKey?: string | null;
  /**
   * LA LIGNE « + » EN FIN DE TABLEAU, façon Airtable (Louis, 13/11/2026) : une ligne fine,
   * une icône « + » seule, alignée sur la première colonne. Elle ouvre la même création
   * que le bouton de l'en-tête : l'appelant lui passe CE geste, jamais un second chemin.
   * Sans `onAdd` ni `addLabel`, pas de ligne.
   */
  onAdd?: () => void;
  /** Le nom du geste, lu par le lecteur d'écran et en info-bulle : « Nouvel équipement ». */
  addLabel?: string;
  /** Pourquoi cette personne n'ajoute pas (un droit) : la ligne « + » est grisée, et `onAdd` l'annonce. */
  addReason?: string;
  /** Ce qui dessine le lien d'une cellule (`RecordColumn.href`) : le `Link` du routeur. Un `<a>` à défaut. */
  link?: React.ElementType;
  /**
   * LE FORMAT DU TABLEAU, l'un des trois (Louis, 18/12/2026, voir `TableFormat`). Posé en
   * `data-table-format` sur le tableau : c'est ce que le contrôle du produit relit au rendu.
   * `SectionTable` le pose seul ; un écran de liste pose `primary`.
   */
  format?: TableFormat;
  /**
   * LES GESTES D'UNE LIGNE (Louis, 18/12/2026, ticket 1246t8za4dt) : le tableau les pose dans une
   * DERNIÈRE colonne titrée « Actions », et en décide le dessin (`RowActions`) : un geste est un
   * texte bleu cliquable à son libellé (variante `link`), plusieurs un menu « ⋮ » en texte seul. Une ligne sans geste
   * rend une liste vide. Aucun écran ne dessine plus un geste dans une colonne à lui.
   */
  rowActions?: (row: T) => readonly RowAction[];
  className?: string;
}

/**
 * LES TROIS FORMATS DE TABLEAU, et rien d'autre (Louis, 18/12/2026, ticket 1246t8za4ey) :
 *
 * - `primary`, le tableau PRINCIPAL : la liste d'une page de liste (les Équipements), avec sa
 *   barre d'outils, sa pagination et sa sélection. `RecordTable` dans l'écran de liste ;
 * - `secondary`, le tableau SECONDAIRE : un onglet de fiche qui n'a que lui (le volet à droite
 *   peut rester). Il prend toute la largeur du bloc central, d'un bord à l'autre, avec sa barre
 *   (Filtres, Colonnes, recherche, Exporter) : les Relevés d'un équipement, les Besoins d'une
 *   affaire. `SectionTable format="secondary"` ;
 * - `tertiary`, le tableau TERTIAIRE : un tableau parmi d'autres blocs d'une page, d'une fiche
 *   ou d'un panneau. Un titre, un filet sous le titre, puis le tableau DE LA LARGEUR DU TITRE
 *   (`TERTIARY_TABLE_INSET`, sans retrait), sans barre d'outils. `SectionTable` (le défaut).
 */
export type TableFormat = 'primary' | 'secondary' | 'tertiary';

/**
 * Le tableau tertiaire a la largeur de son titre et de son filet, ni plus ni moins (Louis,
 * 19/12/2026 : « je voulais juste que ça n'aille pas jusqu'à la bordure à droite et gauche mais je
 * voulais bien que ça prenne la pleine largeur comme le titre au dessus »). L'espace à droite et à
 * gauche est la marge de la rubrique, que le titre a aussi ; le retrait du 18/12 en ajoutait un
 * second sous le filet, et il est retiré. La constante reste (vide) pour ses appelants.
 */
export const TERTIARY_TABLE_INSET = '';

export type RecordTableDensity = 'standard' | 'compact';

/**
 * Un trait déjà tiré sur le bord haut de l'en-tête : le haut d'une enveloppe (le filet que pose
 * l'écran autour du tableau), ou le bas d'une barre posée juste au-dessus (les onglets d'une fiche).
 * Les lignes du tableau, qui passent sous l'en-tête au défilement, ne comptent pas.
 */
function traitSurLeBord(table: HTMLElement, x: number, bord: number): boolean {
  const tire = (s: CSSStyleDeclaration, cote: 'Top' | 'Bottom') =>
    parseFloat(s[`border${cote}Width`]) >= 1 && s[`border${cote}Style`] !== 'none'
    && !/^transparent$|rgba\(.*,\s*0\)$/.test(s[`border${cote}Color`]);
  for (let a = table.parentElement; a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a);
    if (tire(s, 'Top') && Math.abs(a.getBoundingClientRect().top + parseFloat(s.borderTopWidth) - bord) < 1.5) return true;
  }
  if (bord < 1) return false;
  for (const e of document.elementsFromPoint(x, bord - 0.5)) {
    if (e.contains(table) || table.contains(e)) continue;
    if (tire(getComputedStyle(e), 'Bottom') && Math.abs(e.getBoundingClientRect().bottom - bord) < 1.5) return true;
  }
  return false;
}

/** Le retrait vertical d'une cellule du corps, par densité. */
// La densité façon Supabase (12/11/2026) : des lignes d'environ 36 px en texte de 13.
const RETRAIT: Record<RecordTableDensity, string> = { standard: 'py-sm', compact: 'py-xs' };

export function RecordTable<T>({
  rows,
  columns: colonnesDeLAppelant,
  rowKey,
  identity,
  onOpen,
  selection,
  sort,
  empty,
  widths,
  onWidths,
  density = 'standard',
  detail,
  group,
  groupContent,
  groupActions,
  activeKey,
  onAdd,
  addLabel,
  addReason,
  link: Lien = 'a',
  format,
  rowActions,
  className,
}: RecordTableProps<T>) {
  /* La colonne « Actions », la dernière, quand l'écran déclare des gestes de ligne. */
  const columns: readonly RecordColumn<T>[] = React.useMemo(() => (rowActions ? [
    ...colonnesDeLAppelant,
    {
      id: '__actions',
      header: 'Actions',
      icon: 'moreActions' as const,
      sortable: false,
      value: () => '',
      render: (row: T) => {
        const nom = identity.label?.(row) ?? identity.value?.(row);
        return <RowActions actions={rowActions(row)} name={nom === undefined || nom === '' ? 'cette ligne' : String(nom)} />;
      },
    },
  ] : colonnesDeLAppelant), [colonnesDeLAppelant, rowActions, identity]);
  const retrait = RETRAIT[density] ?? RETRAIT.standard;
  const [deplies, setDeplies] = React.useState<ReadonlySet<string>>(() => new Set());
  const deplier = (id: string) =>
    setDeplies((d) => {
      const suite = new Set(d);
      if (suite.has(id)) suite.delete(id);
      else suite.add(id);
      return suite;
    });
  /* Toute la largeur du tableau, pour une bande ou un détail. */
  const colonnesSansRemplissage = (selection ? 1 : 0) + 1 + columns.length;
  const sorted = React.useMemo(() => {
    if (!sort?.state) return rows;
    const col = columns.find((c) => c.id === sort.state!.column);
    const read =
      col?.value ??
      (sort.state.column === 'identity' ? identity.value : undefined) ??
      (() => null);
    return [...rows].sort((a, b) => compare(read(a), read(b), sort.state!.direction));
  }, [rows, columns, sort?.state, identity]);

  const keys = sorted.map(rowKey);
  // `selection` est optionnelle — « sans elle, pas de colonne de cases », dit
  // la fiche — et elle est gardée partout ailleurs. Ici elle ne l'était pas :
  // un tableau sans sélection plantait dès la première ligne. Trouvé par la
  // rubrique de collection d'une fiche, premier appelant à s'en passer.
  const allChecked =
    selection !== undefined && keys.length > 0 && keys.every((c) => selection.values.has(c));
  const checkedCount = selection ? keys.filter((c) => selection.values.has(c)).length : 0;

  function toggle(id: string) {
    if (!selection) return;
    const s = new Set(selection.values);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    selection.onChange(s);
  }

  /**
   * Dès qu'une largeur est réglée, la mise en page passe en `fixed`.
   *
   * En `auto`, une largeur n'est qu'une suggestion : le tableau redistribue
   * l'espace disponible, et rétrécir une colonne ne la rapproche pas de la
   * suivante — le geste semble ne rien faire. En `fixed`, chaque colonne prend
   * exactement ce qu'on lui donne, ce qui oblige à en donner à toutes.
   */
  /*
    Les largeurs PENDANT le glissement, tant que l'appelant n'a pas rattrapé.

    `onWidths` était appelé à chaque mouvement de souris. L'écran des
    Équipements y écrit l'URL : un glissement de vingt-quatre pas déclenchait
    vingt-quatre navigations, donc vingt-quatre requêtes sur trente et un mille
    lignes. Sur une vraie machine, la souris en émet bien davantage, l'interface
    n'a plus le temps de peindre, et le glissement paraît ne rien faire — c'est
    exactement ce que Louis a vu.

    On garde donc la largeur ici le temps du geste, et on ne prévient l'appelant
    qu'au relâchement. `enCours` s'efface quand ce qu'il porte revient par les
    props : jusque-là, l'effacer ferait clignoter la colonne à son ancienne
    largeur le temps d'une image.
  */
  const [enCours, setEnCours] = React.useState<Record<string, number> | null>(null);
  const boite = React.useRef<HTMLDivElement>(null);
  const [bords, setBords] = React.useState({ droite: false });
  const mesurerLesBords = React.useCallback(() => {
    const b = boite.current;
    if (!b) return;
    const droite = b.scrollLeft + b.clientWidth < b.scrollWidth - 1;
    setBords((a) => (a.droite === droite ? a : { droite }));
  }, []);
  React.useEffect(() => {
    mesurerLesBords();
    const b = boite.current;
    if (!b || typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(mesurerLesBords);
    o.observe(b);
    if (b.firstElementChild) o.observe(b.firstElementChild);
    return () => o.disconnect();
  }, [mesurerLesBords]);

  /*
    L'EN-TÊTE QUI SUIT LA ZONE QUI DÉFILE (07/09/2026, posé le 10/10/2026).

    `sticky top-0` colle l'en-tête à l'enveloppe ci-dessous, qui défile en
    largeur : une boîte `overflow-x: auto` est un conteneur de défilement sur
    les DEUX axes. Dans une liste, elle a une hauteur bornée et défile aussi en
    hauteur, et le collant marche. Sur une fiche, c'est la zone qui défile, pas
    elle : mesuré sur un barème de 78 lignes, l'en-tête était à -671 px après
    1 200 px de défilement.

    Quand l'enveloppe ne défile pas en hauteur, l'en-tête se décale donc à la
    main, du défilement de l'ancêtre qui défile vraiment. Quand elle défile,
    rien ne change : le collant suffit, et le décalage vaut zéro.
  */
  const entete = React.useRef<HTMLTableSectionElement>(null);
  /*
    UN TRAIT AU-DESSUS DE L'EN-TÊTE, ET UN SEUL (Louis, 14/12/2026, ticket 1246t8z96yh, sur la
    Facturation : « il n'y a pas de ligne au-dessus […] Normalement, on a ça partout »).

    Le trait du haut venait de l'écran, posé AUTOUR du tableau (`border-t` sur l'enveloppe) ou par
    la barre au-dessus. Quand c'est la page qui défile et non la boîte du tableau, l'en-tête suit en
    collant et le trait de l'enveloppe part avec elle ; et un écran qui ne posait rien n'en avait
    pas. La cellule d'en-tête porte donc toujours un trait haut, mais ne le COLORE que si aucun
    autre n'est déjà sur son bord : au repos sous une enveloppe filetée, collée sous une barre
    filetée, elle s'efface ; seule en haut de ce qui défile, elle le tire. Jamais deux traits, et
    la hauteur ne bouge pas d'un état à l'autre.
  */
  const [traitPropre, setTraitPropre] = React.useState(false);
  React.useEffect(() => {
    const b = boite.current;
    const t = entete.current;
    if (!b || !t) return;
    /* L'ancêtre qui défile se cherche à CHAQUE fois, parmi ceux qui débordent
       vraiment : une enveloppe en `overflow-y: auto` qui ne déborde pas n'est
       pas celle qu'on fait défiler, et s'arrêter à la première trompait. */
    const ancetreQuiDefile = () => {
      let a = b.parentElement;
      while (a && !(a.scrollHeight > a.clientHeight + 1 && /(auto|scroll|overlay)/.test(getComputedStyle(a).overflowY))) a = a.parentElement;
      return a;
    };
    let image = 0;
    const suivre = () => {
      image = 0;
      const table = t.parentElement;
      if (!table) return;
      const defileSeule = b.scrollHeight > b.clientHeight + 1;
      const ancetre = defileSeule ? null : ancetreQuiDefile();
      const haut = ancetre ? Math.max(0, ancetre.getBoundingClientRect().top) : 0;
      const r = table.getBoundingClientRect();
      const d = defileSeule ? 0 : decalageEntete(haut, r.top, r.height, t.offsetHeight);
      t.style.transform = d ? `translateY(${d}px)` : '';
      // Le bord se lit sur une CELLULE : c'est elle qui colle (`sticky`), la ligne d'en-tête part
      // avec le défilement de la boîte. Caché (un téléphone), l'en-tête n'a pas de bord à juger.
      const cellule = t.querySelector('th');
      if (t.offsetHeight && cellule) setTraitPropre(!traitSurLeBord(table, b.getBoundingClientRect().left + 12, cellule.getBoundingClientRect().top));
    };
    const demander = () => { if (!image) image = requestAnimationFrame(suivre); };
    suivre();
    // En capture sur le document : le défilement d'un ancêtre ne remonte pas, mais il s'y capte.
    document.addEventListener('scroll', demander, { capture: true, passive: true });
    window.addEventListener('resize', demander);
    // Ce qui entoure le tableau peut changer sans défilement (une barre qui paraît au-dessus).
    const o = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(demander);
    for (let a: Element | null = b; o && a && a !== document.body; a = a.parentElement) o.observe(a);
    return () => {
      o?.disconnect();
      document.removeEventListener('scroll', demander, { capture: true });
      window.removeEventListener('resize', demander);
      if (image) cancelAnimationFrame(image);
    };
  }, [rows.length]);

  const memesLargeurs = (a: Record<string, number>, b?: Record<string, number>) => {
    const cles = Object.keys(a);
    return !!b
      && cles.length === Object.keys(b).length
      && cles.every((k) => a[k] === b[k]);
  };

  React.useEffect(() => {
    if (enCours && memesLargeurs(enCours, widths)) setEnCours(null);
  });

  /* L'état vide APRÈS le dernier hook : rendu plus tôt, il sautait les hooks ci-dessus dès
     qu'une recherche vidait la liste, et React faisait tomber la page (« Rendered fewer hooks »). */
  if (rows.length === 0 && empty) return <>{empty}</>;

  const largeurs = enCours ?? widths;

  const regle = largeurs && Object.keys(largeurs).length > 0;
  // Une colonne réglée ajoute la colonne de remplissage : une ligne pleine (bande, détail, « + ») la couvre aussi.
  const toutesColonnes = colonnesSansRemplissage + (regle ? 1 : 0);
  const LARGEUR_PAR_DEFAUT = 160;
  /*
    La largeur RÉELLE de la colonne des cases, et non celle qu'on souhaite.

    Elle valait 40 pendant que la colonne en mesurait 42 — vingt-quatre pixels
    de retrait à gauche plus la case de dix-huit. Le décalage de la colonne
    d'identité, lui, était écrit `left-10`, soit 40 : les deux colonnes figées
    se chevauchaient donc de deux pixels dès qu'on défilait, et l'identité
    passait par-dessus les cases.

    Une seule valeur, posée sur la cellule ET sur le décalage : les deux ne
    peuvent plus diverger. Changer le retrait de la case oblige à changer ce
    nombre, et le test le dit.
  */
  const LARGEUR_CASE = 42;
  const enPixels = (v?: string) => {
    if (!v) return undefined;
    const rem = /^([\d.]+)rem$/.exec(v);
    if (rem) return Math.round(Number(rem[1]) * 16);
    const px = /^([\d.]+)px$/.exec(v);
    return px ? Math.round(Number(px[1])) : undefined;
  };
  const largeurNum = (id: string, indice?: string) =>
    largeurs?.[id] ?? enPixels(indice) ?? LARGEUR_PAR_DEFAUT;
  const largeurDe = (id: string, indice?: string) =>
    regle ? `${largeurNum(id, indice)}px` : indice;

  // En mise en page fixe, le tableau doit avoir une largeur définie : sur une
  // largeur `max-content`, le navigateur ignore les colonnes qu'on lui donne.
  const largeurTable = regle
    ? (selection ? LARGEUR_CASE : 0)
      + largeurNum('identity')
      + columns.reduce((t, c) => t + largeurNum(c.id, c.width), 0)
    : undefined;

  // La case et l'identité restent en place quand les colonnes défilent, et
  // l'en-tête quand on défile verticalement. Les deux se croisent au coin haut
  // gauche : il lui faut un cran de plus, sinon une cellule passe par-dessus.
  /*
    Les deux colonnes figées, et l'ordre de leurs plans.

    La case passe AU-DESSUS de l'identité : elles ne se recouvrent plus, mais
    si un arrondi de sous-pixel les faisait se toucher, c'est la case qui doit
    gagner — l'identité qui déborde sur la case est ce que l'œil attrape.
    Toutes deux restent au-dessus des colonnes qui défilent, dont le plan est
    automatique.
  */
  // valeur-en-dur-ok: empilement local des colonnes et de l'en-tête collants
  const stickyBox = 'sticky left-0 z-20';
  // Une valeur qui se corrige DANS l'identité passe devant les lignes d'en dessous, figées au même plan.
  // valeur-en-dur-ok: le même empilement local
  const stickyIdentity = 'sticky z-10 has-[[data-in-place-open]]:z-20';
  /*
    Ces deux plans servent DEUX FOIS : dans le corps et dans l'en-tête. C'est
    ce qui rend l'ordre vrai partout plutôt qu'à un seul endroit.

    Il a fallu pour cela que l'en-tête soit son PROPRE contexte d'empilement
    (voir `thead` plus bas). Sans lui, ses deux cellules figées portaient un
    `z-40` commun — posé pour passer devant le corps — et `cn`, qui est un
    `tailwind-merge`, écrasait le z-20 et le z-10 : les deux se retrouvaient au
    même plan, et c'est l'identité, plus tard dans le DOM, qui gagnait. Le
    recouvrement corrigé dans le corps le 29/08/2026 restait donc entier dans
    l'en-tête, où rien ne le mesurait.
  */
  /*
    **Sans largeur réglée, l'identité se borne à 28rem.** Le tableau se met alors en
    page au contenu, et la cellule ne passe pas à la ligne : un constat d'écart de
    trois cents caractères la rendait large de 2 133 px. Figée à gauche, elle
    couvrait toutes les autres colonnes, même en faisant défiler — « Colonnes 6 »,
    et seul « Constat » à l'écran (Louis, 28/10/2026, en production). Bornée, elle
    se coupe en points de suspension ; avec des largeurs réglées, la cellule décide.
  */
  const borneIdentite = regle || identity.grow ? 'sm:max-w-full' : 'sm:max-w-[28rem]';
  // Le décalage vient du même nombre que la largeur : voir `LARGEUR_CASE`.
  const decalageIdentite = { left: selection ? LARGEUR_CASE : 0 };

  // Les en-têtes : petites capitales, sur le fond discret, collées en haut.
  const headerStyle =
    // L'en-tête est blanc, un simple filet dessous : le gris est réservé à la barre latérale (12/11/2026).
    // Le trait du haut : voir `traitPropre`, qui l'efface depuis le `thead`.
    `sticky top-0 border-t border-b border-border-soft bg-bg px-md py-sm whitespace-nowrap ${TABLE_HEAD}`;

  /**
   * La poignée de redimensionnement, au bord droit d'un en-tête.
   *
   * On suit le pointeur plutôt que d'écouter le survol : une fois la poignée
   * saisie, le curseur sort largement de la colonne, et un `mouseleave`
   * interromprait le geste au premier écart.
   */
  function poignee(id: string, largeurActuelle?: number) {
    if (!onWidths) return null;
    return (
      <span
        role="separator"
        aria-label="Régler la largeur de la colonne"
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const th = (e.currentTarget.parentElement as HTMLElement | null);
          const depart = e.clientX;

          /*
            On fige la largeur RENDUE de TOUTES les colonnes, pas seulement de
            celle qu'on tire.

            Sans cela, le bord décrochait du curseur dès le premier pixel.
            La cause n'était pas la formule — elle part bien de la largeur
            saisie au `mousedown` — mais un changement de MISE EN PAGE : tant
            qu'aucune largeur n'est réglée, le tableau est en `w-max min-w-full`
            et ses colonnes s'étirent pour remplir la place ; à la première
            largeur posée il bascule en `table-fixed`, et toutes les autres
            colonnes retombent d'un coup sur leur largeur déclarée ou sur les
            cent soixante par défaut. Le tableau se réagence sous la main, et le
            bord qu'on tient part avec lui.

            En relevant l'existant d'abord, la bascule ne change plus rien à
            l'écran : seule la colonne tirée bouge.
          */
          const base: Record<string, number> = { ...widths };
          const entete = th?.parentElement;
          if (entete) {
            for (const cellule of entete.querySelectorAll('th[data-colonne]')) {
              const cle = (cellule as HTMLElement).dataset.colonne!;
              if (base[cle] === undefined) {
                base[cle] = Math.round(cellule.getBoundingClientRect().width);
              }
            }
          }

          const initiale = largeurActuelle ?? base[id] ?? th?.getBoundingClientRect().width ?? 120;
          let dernier: Record<string, number> = { ...base, [id]: initiale };
          const bouger = (m: MouseEvent) => {
            // Un plancher : une colonne réduite à zéro ne se rattrape plus.
            const l = Math.max(64, Math.round(initiale + m.clientX - depart));
            dernier = { ...base, [id]: l };
            // Pendant le geste, la largeur reste ICI : prévenir l'appelant à
            // chaque mouvement lui ferait recharger son écran soixante fois par
            // seconde.
            setEnCours(dernier);
          };
          const lacher = () => {
            document.removeEventListener('mousemove', bouger);
            document.removeEventListener('mouseup', lacher);
            // Une seule fois, au relâchement : c'est là que la largeur devient
            // une décision, et non plus un geste en cours.
            onWidths(dernier);
          };
          document.addEventListener('mousemove', bouger);
          document.addEventListener('mouseup', lacher);
        }}
        onDoubleClick={() => {
          // Double-clic : la colonne reprend sa largeur naturelle.
          const reste = { ...widths };
          delete reste[id];
          setEnCours(reste);
          onWidths(reste);
        }}
        // valeur-en-dur-ok: la poignée de redimensionnement, au pixel
        className="absolute inset-y-0 right-0 w-[5px] cursor-col-resize hover:bg-primary/40"
      />
    );
  }

  // Rendu, pas composant : un sous-composant défini dans le corps du parent
  // change d'identité à chaque rendu, et React remonte alors tout l'en-tête —
  // le focus se perd au premier tri, et le bouton cliqué n'est plus le même.
  function header(id: string, label: React.ReactNode, icone?: IconRole) {
    const contenu = icone ? (
      <>
        <Icon role={icone} aria-hidden className="size-3.5 shrink-0 text-text-subtle" />
        <span className="truncate">{label}</span>
      </>
    ) : (
      label
    );
    if (!sort) return <span className="inline-flex items-center gap-xs">{contenu}</span>;
    const active = sort.state?.column === id;
    return (
      <button
        type="button"
        onClick={() => sort.onChange(nextSort(sort.state, id))}
        // `uppercase` explicite : un bouton n'hérite pas de `text-transform`,
        // et les en-têtes triables s'affichaient en casse normale à côté des
        // non triables, en capitales.
        className="inline-flex max-w-full items-center gap-xs rounded-control hover:text-text focus-ring"
      >
        {contenu}
        {active && (
          <Icon
            role={sort.state!.direction === 'asc' ? 'collapse' : 'expand'}
            aria-hidden
            className="size-3"
          />
        )}
      </button>
    );
  }

  // Les colonnes d'une carte de téléphone : celles marquées `phone`, ou les
  // deux premières ; deux au plus.
  const marquees = columns.some((c) => c.phone);
  const surCarte = new Set(columns.filter((c, i) => c.id !== '__actions' && (marquees ? c.phone : i < 2)).slice(0, 2).map((c) => c.id));
  // Les gestes d'une ligne restent atteignables sur la carte d'un téléphone, sans « Actions : ».
  if (rowActions) surCarte.add('__actions');
  /*
    Une valeur absente ne prend pas de ligne sur la carte d'un téléphone :
    « Type : — » se lisait sous chaque appel sans type (renotation du
    12/10/2026). Sur le bureau, la cellule garde son « — », qui tient la
    colonne. Absent : rien, une chaîne vide, ou le symbole de vide, nu ou dans
    un seul élément (`<span className="text-text-muted">—</span>`).
  */
  const vide = (v: React.ReactNode): boolean => v === null || v === undefined || v === false
    || (typeof v === 'string' && (v.trim() === '' || v.trim() === '—'))
    || (React.isValidElement<{ children?: React.ReactNode }>(v) && typeof v.type === 'string' && vide(v.props.children ?? null));

  return (
    /*
      Variante design-eu (26/09/2026) : le tableau DIT qu'il déborde. Mesuré par
      la critique indépendante : 713 px de colonnes cachés sur les affaires,
      537 sur les équipements, sans rien qui le signale — la barre de
      défilement de macOS est invisible. Une ombre au bord droit tant qu'il
      reste des colonnes à droite (et au bord gauche dès qu'on a défilé),
      comme chez Linear et Attio.
    */
    <div data-table-format={format} className={cn('relative flex min-h-0 flex-1 flex-col', className)}>
    <div ref={boite} onScroll={mesurerLesBords} className="min-h-0 flex-1 overflow-auto">
      <table
        /* `min-width: 100%` : rétrécir une colonne ne raccourcit pas le tableau (Louis,
           13/12/2026 : « elle va pas jusqu'au bout de l'écran […] ça doit continuer »). La place
           qui reste va à la colonne de remplissage, en dernier ; les colonnes réglées gardent
           exactement leur largeur. */
        style={largeurTable ? { width: largeurTable, minWidth: '100%' } : undefined}
        className={cn(
          'border-separate border-spacing-0 text-left text-description',
          regle ? 'table-fixed' : 'w-max min-w-full',
          /*
            **Sur un téléphone, une ligne devient une CARTE à deux niveaux**
            (audit A2-11, comme Linear et Attio mobiles) : l'identité en titre,
            puis les deux premières colonnes, précédées de leur nom. Les
            colonnes de bureau dans un cadre qui défilait en largeur ne
            montraient que « Prévue le » et « Échéance ». Le DOM reste le même :
            seule la mise en page change, en CSS.
          */
          'max-sm:block max-sm:!w-full',
        )}
      >
        {/*
          L'en-tête passe devant le corps ICI, une fois, plutôt que cellule par
          cellule. `relative z-30` en fait un contexte d'empilement : ce qu'il
          contient s'ordonne entre soi, et l'ensemble reste au-dessus des
          lignes qui défilent dessous. Les plans des cellules figées redeviennent
          ainsi les mêmes que dans le corps.
        */}
        {/* L'effacement du trait du haut se pose ICI et non sur la cellule : `cn` fusionne les
            classes, et le `border-border-soft` qu'une cellule repose après (son trait de droite)
            effaçait un `border-t-transparent` posé avant. Depuis le `thead`, la règle l'emporte. */}
        {/* valeur-en-dur-ok: empilement local des colonnes et de l'en-tête collants */}
        <thead ref={entete} className={cn('relative z-30 max-sm:hidden', !traitPropre && '[&>tr>th]:border-t-transparent')}>
          <tr>
            {selection && (
              <th
                scope="col"
                style={{ width: LARGEUR_CASE }}
                className={cn(stickyBox, headerStyle, 'py-sm pr-0 pl-xl')}
              >
                {/*
                  `block` : la case est un élément EN LIGNE, donc posée sur la
                  ligne de base du texte de sa cellule. La cellule est bien
                  centrée, mais la case flotte trois pixels au-dessus de son
                  milieu — mesuré : centre de ligne à 241, centre de case à 238.
                  En bloc, il n'y a plus de ligne de base à suivre et la cellule
                  la centre pour de bon.
                */}
                <Checkbox
                  className="block"
                  checked={allChecked}
                  onCheckedChange={() =>
                    selection.onChange(allChecked ? new Set() : new Set(keys))
                  }
                  aria-label={allChecked ? 'Tout désélectionner' : 'Tout sélectionner'}
                />
              </th>
            )}
            <th
              scope="col"
              data-colonne="identity"
              style={{
                ...decalageIdentite,
                ...(regle ? { width: largeurDe('identity') } : {}),
              }}
              // Pas de `relative` ici : `sticky` sert déjà de repère aux
              // enfants positionnés, et les deux classes se disputeraient — la
              // dernière gagne, et l'en-tête cesserait de coller au défilement.
              // Sans case à cocher, la première colonne prend la marge de la page
              // (`pl-xl`), comme la case quand elle est là : sinon le tableau
              // part 12 px plus à gauche que le titre et la barre d'outils
              // (Louis, 07/10/2026, sur la Facturation puis sur les Pièces).
              className={cn(stickyIdentity, headerStyle, 'border-r border-border-soft', !selection && 'pl-xl', identity.grow && !regle && 'w-full')}
              aria-sort={
                sort?.state?.column === 'identity'
                  ? sort.state.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined
              }
            >
              {header('identity', identity.header, identity.icon)}
              {poignee('identity', widths?.identity)}
            </th>
            {columns.map((c, i) => (
              <th
                key={c.id}
                scope="col"
                data-colonne={c.id}
                style={
                  regle
                    ? { width: largeurDe(c.id, c.width) }
                    : c.width
                      ? { minWidth: c.width }
                      : undefined
                }
                className={cn(
                  headerStyle,
                  'border-r border-border-soft last:border-r-0',
                  c.grow && !regle && 'w-full',
                  c.numeric && 'text-right',
                  i === columns.length - 1 && 'pr-xl',
                )}
                title={c.hint}
                aria-sort={
                  sort?.state?.column === c.id
                    ? sort.state.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
              >
                <span className="block overflow-hidden text-ellipsis">
                  {c.sortable === false
                    ? <span className="inline-flex items-center gap-xs">
                        {c.icon
                          ? <Icon role={c.icon} aria-hidden className="size-3.5 shrink-0 text-text-subtle" />
                          : null}
                        <span className="truncate">{c.header}</span>
                      </span>
                    : header(c.id, c.header, c.icon)}
                </span>
                {poignee(c.id, widths?.[c.id])}
              </th>
            ))}
            {regle ? <th aria-hidden data-remplissage="" className={cn(headerStyle, 'p-0')} /> : null}
          </tr>
        </thead>

        {/*
          UNE SEULE TAILLE DE TEXTE DANS LES LIGNES (Louis, 09/12/2026 : « il y a des trucs
          qui sont très gros […] ça tranche avec le reste »). Le tableau écrit en
          `text-description` (13 px) depuis le 12/11/2026, et une cellule qui demande
          `text-small` (14 px), comme la date ou le numéro d'équipement des Visites,
          sortait d'un pixel au-dessus de ses voisines. Ici, la taille du tableau l'emporte ;
          la graisse et la couleur de la cellule restent les siennes.
        */}
        <tbody className="max-sm:block [&_.text-small]:text-description">
          {sorted.map((row, rang) => {
            const id = rowKey(row);
            const check = selection?.values.has(id) ?? false;
            const actif = activeKey != null && activeKey === id;
            const fond = check || actif ? 'bg-info-bg' : 'bg-bg';
            const leDetail = detail ? detail(row) : null;
            const deplie = leDetail != null && deplies.has(id);
            const bande = group ? group(row) : null;
            const gestesDeBande = bande != null && groupActions ? groupActions(bande, row) : null;
            const nouvelleBande = bande != null && (rang === 0 || group!(sorted[rang - 1]) !== bande);
            return (
              <React.Fragment key={id}>
              {nouvelleBande ? (
                <tr className="max-sm:block">
                  <th
                    scope="colgroup"
                    colSpan={toutesColonnes}
                    className="border-b border-border-soft bg-bg px-md py-xs pl-xl text-left text-caption-bold text-text-muted max-sm:block max-sm:px-base"
                  >
                    {gestesDeBande?.length ? (
                      <span className="flex items-center justify-between gap-sm">
                        <span className="min-w-0">{groupContent ? groupContent(bande!, row) : bande}</span>
                        <RowActions actions={gestesDeBande} name={bande!} />
                      </span>
                    ) : groupContent ? groupContent(bande!, row) : bande}
                  </th>
                </tr>
              ) : null}
              {/* `group` : les cellules figées portent leur propre fond opaque, sans
                  quoi le contenu défilant passerait dessous. Ce fond recouvre le
                  survol de la ligne, et seule une partie du tableau grisait. */}
              <tr aria-current={actif ? 'true' : undefined} className={cn('group transition-colors duration-(--arq-duration-rapide)', fond, !check && !actif && 'hover:bg-bg-muted',
                'max-sm:grid max-sm:items-baseline max-sm:gap-x-sm max-sm:gap-y-xxs max-sm:border-b max-sm:border-border-soft max-sm:px-base max-sm:py-sm',
                selection ? 'max-sm:grid-cols-[auto_minmax(0,1fr)]' : 'max-sm:grid-cols-[minmax(0,1fr)]')}>
                {selection && (
                  <td
                    style={{ width: LARGEUR_CASE }}
                    className={cn(
                      stickyBox,
                      fond,
                      !check && 'transition-colors duration-(--arq-duration-rapide) group-hover:bg-bg-muted',
                      'border-b border-border-soft py-0 pr-0 pl-xl',
                      'max-sm:static max-sm:row-span-3 max-sm:block max-sm:border-0 max-sm:p-0 max-sm:pt-xxs',
                    )}
                  >
                    {/* `block` : voir la case de l'en-tête, même raison. */}
                    <Checkbox
                      className="block"
                      checked={check}
                      onCheckedChange={() => toggle(id)}
                      // Le nom de la ligne, pas sa clé : un lecteur d'écran qui
                      // annonce « Sélectionner 84b01673-fa05… » ne dit rien.
                      aria-label={`Sélectionner ${identity.label?.(row) ?? identity.value?.(row) ?? id}`}
                    />
                  </td>
                )}
                <td
                  style={decalageIdentite}
                  className={cn(
                    stickyIdentity,
                    fond,
                    !check && !actif && 'transition-colors duration-(--arq-duration-rapide) group-hover:bg-bg-muted',
                    actif && 'shadow-[inset_2px_0_0_var(--color-primary)]',
                    // Une colonne rétrécie coupe son lien au lieu de le laisser passer sur la voisine (recette, 13/10/2026).
                    'border-r border-b border-border-soft px-md whitespace-nowrap sm:overflow-hidden',
                    /* TOUTE IDENTITÉ, code ou nom, en DM Sans 500 (`IDENTIFIER`, Louis, 13 et 14/11/2026),
                       et à 500 même quand l'appelant rend la sienne plus grasse (14/11/2026 : une seule
                       graisse d'identité d'une ligne à l'autre). Une précision dessous (immeuble, adresse)
                       ou une absence (« Sans numéro ») en `text-small` ou `text-caption` reste à 500
                       aussi : sans cela, la graisse de son préréglage (400) l'emporterait. */
                    IDENTIFIER,
                    '[&_.font-semibold]:font-medium [&_.font-bold]:font-medium [&_.text-small]:font-medium [&_.text-caption]:font-medium',
                    retrait,
                    !selection && 'pl-xl',
                    // Sur une carte, le titre passe sur deux lignes au plus, avec ses points de suspension :
                    // il était coupé net au bord (« Remplacement complet OPH DES ACACI », renotation du 12/10/2026).
                    'max-sm:static max-sm:block max-sm:whitespace-normal max-sm:border-0 max-sm:p-0',
                  )}
                >
                  {leDetail != null ? (
                    <button
                      type="button"
                      aria-expanded={deplie}
                      aria-label={`${deplie ? 'Replier' : 'Déplier'} : ${identity.label?.(row) ?? identity.value?.(row) ?? id}`}
                      onClick={() => deplier(id)}
                      /* Centrée sur la PREMIÈRE ligne du nom : flottante et plus haute que la ligne, elle
                         pendait sous lui (Louis, 16/12/2026). Ses marges la ramènent à une hauteur de ligne. */
                      className="mr-xs inline-grid size-6 place-items-center rounded-control align-middle text-text-muted hover:bg-bg-muted focus-ring sm:float-left sm:-ml-xs sm:my-[calc((1lh-1.5rem)/2)]"
                    >
                      <Icon role={deplie ? 'collapse' : 'expand'} size="sm" aria-hidden />
                    </button>
                  ) : null}
                  {onOpen ? (
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      // Avec une ligne choisie, ouvrir CHOISIT : le bouton dit s'il l'est.
                      aria-pressed={activeKey !== undefined ? actif : undefined}
                      onMouseEnter={identity.grow && !regle ? undefined : titreSiCoupe}
                      className={cn(
                        'rounded-control text-primary hover:underline focus-ring max-sm:line-clamp-2 max-sm:text-left max-sm:[overflow-wrap:anywhere] sm:block sm:truncate sm:text-left',
                        borneIdentite,
                        /* Une identité qui prend la largeur libre la remplit : son texte est posé en
                           absolu (`Libre`), et le bouton restait à sa largeur minimale, le nom coupé au milieu
                           d'une colonne vide (paramètres, 12/11/2026). */
                        identity.grow && !regle && 'sm:w-full',
                      )}
                    >
                      {identity.grow && !regle
                        ? <Libre titre={texteDe(identity.value?.(row), identity.render(row))}>{identity.render(row)}</Libre>
                        : identity.render(row)}
                    </button>
                  ) : (
                    <span onMouseEnter={identity.grow && !regle ? undefined : titreSiCoupe} className={cn('max-sm:line-clamp-2 max-sm:[overflow-wrap:anywhere] sm:block sm:truncate', borneIdentite)}>
                      {identity.grow && !regle
                        ? <Libre titre={texteDe(identity.value?.(row), identity.render(row))}>{identity.render(row)}</Libre>
                        : identity.render(row)}
                    </span>
                  )}
                </td>
                {columns.map((c, i) => {
                  const brut = c.render(row);
                  const lien = vide(brut) ? null : c.href?.(row);
                  const contenu = lien
                    ? <Lien href={lien} onClick={(e: React.MouseEvent) => e.stopPropagation()} className={QUIET_LINK}>{brut}</Lien>
                    : brut;
                  return (
                  <td
                    key={c.id}
                    className={cn(
                      'border-r border-b border-border-soft px-md whitespace-nowrap last:border-r-0',
                      retrait,
                      c.numeric && 'text-right tabular-nums',
                      i === columns.length - 1 && 'pr-xl',
                      surCarte.has(c.id) && !vide(contenu)
                        ? 'max-sm:flex max-sm:items-center max-sm:gap-xs max-sm:border-0 max-sm:p-0 max-sm:text-left max-sm:text-caption max-sm:text-text-muted'
                        : 'max-sm:hidden',
                      selection && 'max-sm:col-start-2',
                    )}
                  >
                    {/* Une colonne sans en-tête (les gestes d'une ligne) n'écrit pas « : » sur la carte. */}
                    {surCarte.has(c.id) && c.header && c.id !== '__actions' && !vide(contenu) ? <span className="shrink-0 sm:hidden">{c.header} :</span> : null}
                    {regle ? (
                      /*
                        `[&>*]:max-w-full` : quand une largeur est réglée, c'est
                        la COLONNE qui décide, et rien à l'intérieur.

                        Un rendu de cellule doit borner son contenu par lui-même
                        tant que le tableau est en mise en page automatique,
                        sinon une valeur très longue étire la colonne. Ce plafond
                        restait ensuite en place, et le texte se coupait au même
                        endroit quelle que soit la largeur : mesuré sur une
                        colonne portée à 566 pixels, l'enveloppe suivait à 542 et
                        le texte restait borné à 240, avec trois cents pixels de
                        blanc derrière.

                        Le ramener à la largeur de l'enveloppe le laisse à sa
                        place dans l'autre état, et rend la troncature à la
                        colonne dans celui-ci. `max-w-full` et non `max-w-none` :
                        c'est l'enfant qui porte `truncate`, donc c'est lui qui
                        doit connaître sa borne pour poser les points de suite.
                      */
                      <span className="block overflow-hidden text-ellipsis max-sm:min-w-0 [&>*]:max-w-full">
                        {contenu}
                      </span>
                    ) : (
                      // Sans boîte au-delà de 640 px ; en dessous, la valeur se
                      // tronque à côté du nom de sa colonne.
                      <div className="contents max-sm:block max-sm:min-w-0 max-sm:truncate">
                        {c.grow ? <Libre titre={texteDe(c.value?.(row), brut)}>{contenu}</Libre> : contenu}
                      </div>
                    )}
                  </td>
                  );
                })}
                {/* La colonne de remplissage : sans largeur, elle prend ce qui reste jusqu'au bord. */}
                {regle ? <td aria-hidden data-remplissage="" className="border-b border-border-soft p-0 max-sm:hidden" /> : null}
              </tr>
              {deplie ? (
                <tr className="max-sm:block">
                  <td colSpan={toutesColonnes} className="border-b border-border-soft bg-bg-subtle p-0 max-sm:block">
                    {leDetail}
                  </td>
                </tr>
              ) : null}
              </React.Fragment>
            );
          })}
          {onAdd && addLabel ? (
            /*
              LA LIGNE « + » (Louis, 13/11/2026, d'après Airtable). Les lignes « + Nouveau … »
              d'avant étaient trop grosses ; celle-ci est discrète : 32 px, l'icône de 14 px et
              son libellé en 13, le tout en gris, le filet doux de toute ligne et rien de plus.
              C'est un LIEN de fin de tableau, pas un bouton. Le bouton couvre toute la ligne ;
              l'icône et le libellé restent sur la première colonne quand le tableau défile en
              largeur (`sticky`), sans quoi on ne lirait plus ce que la ligne crée.

              **Le libellé est écrit** (Louis, 13/11/2026, correction du jour) : l'icône seule
              laissait deviner ce qu'on ajoute. `addLabel` est donc le texte visible autant que
              le nom accessible, et la même ligne sert partout — liste comme rubrique de fiche.
            */
            <tr className="max-sm:block">
              <td colSpan={toutesColonnes} className="border-b border-border-soft p-0 max-sm:block">
                <button
                  type="button"
                  data-ligne-d-ajout
                  onClick={onAdd}
                  aria-disabled={addReason ? true : undefined}
                  title={addReason}
                  /* L'anneau au clavier seulement, et posé en DEDANS : `focus-ring` le dessine
                     deux pixels en dehors, donc hors du tableau, où l'enveloppe qui défile en
                     largeur le rogne. Même règle (`:focus-visible`), autre décalage. */
                  className="flex h-(--arq-control-md) w-full items-center text-description text-text-muted transition-colors duration-(--arq-duration-rapide) outline-none hover:bg-bg-hover hover:text-text focus-visible:outline-(length:--arq-border-epais) focus-visible:-outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
                >
                  <span className="sticky left-0 flex items-center gap-xs pl-xl whitespace-nowrap max-sm:pl-base">
                    <Icon role="add" size="xs" aria-hidden />
                    {addLabel}
                  </span>
                </button>
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      {selection && checkedCount > 0 && (
        <p className="sr-only" aria-live="polite">
          {selectionLabel(checkedCount, selection.name, selection.plural, selection.feminine)}
        </p>
      )}
      {/* De l'air sous la dernière ligne quand la barre de sélection flotte :
          elle la recouvrait. */}
      {selection && checkedCount > 0 ? <div aria-hidden className="h-[calc(var(--spacing-5xl)+var(--spacing-sm))]" /> : null}
    </div>
    <span
      aria-hidden
      className={cn(
        // valeur-en-dur-ok: empilement local des colonnes et de l'en-tête collants
        'pointer-events-none absolute inset-y-0 right-0 z-30 w-8 max-sm:hidden bg-gradient-to-l from-text/[0.06] to-transparent transition-opacity duration-(--arq-duration-normal)',
        bords.droite ? 'opacity-100' : 'opacity-0',
      )}
    />
    </div>
  );
}
