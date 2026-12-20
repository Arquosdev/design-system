'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { FIELD_PAIR } from '../_lib/field-pair';

/*
  LA PAGE EN CARTES (Louis, 12/11/2026). Sur une page blanche, une carte SÉPARE
  des blocs qui s'empilent ; elle n'encadre jamais un élément seul. Son contour
  est son ombre (`shadow-surface`), sans bordure, rayon de 8 px. Le titre d'un
  bloc se pose AU-DESSUS de sa carte (`GroupTitle`, 13 px, graisse 600, gris),
  8 px plus haut, avec ses gestes à droite (`GroupLink`). Une rubrique qui n'est
  qu'un tableau ou une liste ne prend pas de carte : elle est à plat.
*/

/** La carte : fond blanc, rayon de 8 px, l'ombre pour contour. */
export const SURFACE = 'rounded-block bg-bg shadow-surface';

/*
  Les lignes de champs d'une carte : une `FieldRow` par ligne, 32 px à une ligne seule comme
  celles de la colonne (`FIELD_PAIR.row`, Louis, 14/11/2026 ; 10 px de retrait avant) et 16 px
  de côté, le filet posé EN HAUT de chaque ligne et retiré à la première
  rangée (la dernière n'a donc jamais de trait orphelin). Deux colonnes de champs
  quand la carte passe 900 px (la zone 960 avec ses marges), jamais trois.
*/
const LIGNES =
  'grid grid-cols-1 [&>*]:px-base [&>*]:py-[calc((var(--spacing-xl)+var(--spacing-sm)-1lh)/2)] ' +
  '[&>*]:border-b-0 [&>*]:border-t [&>*]:border-border-soft [&>*:first-child]:border-t-0 [&>[data-pied]]:col-span-full';
export const FIELD_ROWS =
  `${LIGNES} @min-[60rem]:grid-cols-2 sm:[&>*]:grid-cols-[200px_minmax(0,1fr)] @min-[60rem]:[&>*:nth-child(2)]:border-t-0`;
/** Les mêmes lignes sur une colonne étroite (les cotes à côté d'un schéma) : la valeur tient sur sa ligne. */
export const FIELD_ROWS_NARROW = `${LIGNES} sm:[&>*]:grid-cols-[minmax(0,1fr)_auto] [&>*>div]:whitespace-nowrap`;

/** Un tableau dans une carte : il la remplit, les coins restent arrondis, l'en-tête est blanc. */
export const SURFACE_TABLE = `${SURFACE} overflow-clip [&_tbody>tr:last-child>*]:border-b-0 [&_th]:bg-bg`;

/**
 * Le titre d'une rubrique ou d'un groupe : à l'ENCRE PRINCIPALE, 14 px, graisse 600 (Louis,
 * 09/12/2026 : « le fait que c'était assez foncé, ça crée une structure dans la page »). Jamais
 * le gris `text-text-muted` : sans carte, c'est le titre qui porte la structure de la fiche.
 */
export const GROUP_TITLE = 'text-small-bold text-text';

/*
  LE LIEN D'UN TITRE DE RUBRIQUE (« + Ajouter un indice », « Tout voir ») : bleu, sans fond ni
  bordure, son « + » À GAUCHE du texte et sur la même ligne (Louis, 15/12/2026, ticket
  1246t8z9gqu : « Le plus doit être à côté, à gauche »). Une icône du design system est un `svg`,
  que le socle de Tailwind pose en `display: block` : sans `inline-flex`, elle passait au-dessus
  du texte. Le texte d'un lien qui doit se tronquer va dans un `span` `truncate`. Jamais de
  bouton à contour dans un titre de rubrique : c'est ce lien, ou rien.
*/
export const GROUP_LINK =
  'inline-flex items-center gap-xs whitespace-nowrap rounded-control text-description font-medium text-primary hover:underline focus-ring ' +
  'disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0';

type Div = React.ComponentPropsWithoutRef<'div'>;

/** Une carte. */
export function Surface({ className, ...props }: Div) {
  return <div className={cn(SURFACE, className)} {...props} />;
}

/*
  À PLAT : un bloc de champs SEUL dans sa rubrique ne prend pas de carte (une carte
  sépare des blocs, elle n'encadre pas un élément seul). Les mêmes lignes, sans
  ombre ni retrait de côté, entre deux filets : le libellé tombe sur la verticale
  du nom de la fiche et des onglets.
*/
const FLAT = 'border-y border-border-soft [&>*:where(:not([data-arq=button]))]:px-0 @min-[60rem]:[&>*:nth-child(even)]:pl-xl';

/** Une carte de champs (`FieldRow` en lignes, deux colonnes quand elle est large) ; `flat` quand elle est seule. */
export function FieldSurface({ className, narrow = false, flat = false, ...props }: Div & { narrow?: boolean; flat?: boolean }) {
  return (
    <div
      className={cn(!flat && SURFACE, !flat && 'overflow-clip', narrow ? FIELD_ROWS_NARROW : FIELD_ROWS, flat && FLAT, className)}
      {...props}
    />
  );
}

/** Le pied d'une carte de champs : « Afficher N champs vides », sur toute sa largeur. */
export function SurfaceFooter({ className, ...props }: Div) {
  return <div data-pied className={cn('flex items-center border-t border-border-soft px-base py-sm', className)} {...props} />;
}

/** La ligne de titre d'un groupe, seule. */
export function GroupTitle({ title, count, actions, as: Titre = 'h3' }: {
  title: React.ReactNode;
  count?: React.ReactNode;
  actions?: React.ReactNode;
  as?: 'h2' | 'h3' | 'h4';
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-md gap-y-xs">
      {/* Plus de décompte à côté d'un titre de groupe (Louis, 12/11/2026) : `count` est ignoré. */}
      <Titre className={GROUP_TITLE} data-compte={count ?? undefined}>
        {title}
      </Titre>
      {actions ? <div className="flex flex-wrap items-center gap-sm">{actions}</div> : null}
    </div>
  );
}

/** Un groupe : son titre au-dessus, son contenu (une carte) 8 px plus bas. */
export function Group({ title, count, actions, children, className, ...props }: {
  title: React.ReactNode;
  count?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<'section'>, 'title'>) {
  return (
    <section aria-label={typeof title === 'string' ? title : undefined} className={cn('flex min-w-0 flex-col gap-sm', className)} {...props}>
      <GroupTitle title={title} count={count} actions={actions} />
      {children}
    </section>
  );
}

/** Le geste d'un titre de groupe : « Tout voir », « 3 à renseigner ». */
export const GroupLink = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<'button'>>(
  ({ className, type = 'button', ...props }, ref) => <button ref={ref} type={type} className={cn(GROUP_LINK, className)} {...props} />,
);
GroupLink.displayName = 'GroupLink';

/*
  LA RUBRIQUE SANS CARTE (Louis, 09/12/2026, ticket 1246t8z8h9z : « On enlève la notion de
  carte […] c'est plus cohérent avec le reste du logiciel »). C'est la pièce par défaut d'une
  fiche, au milieu comme dans la colonne de droite (`DetailGroup`) : ni carte, ni ombre, ni
  fond ; son titre (le niveau de la colonne, `GROUP_TITLE`), un filet doux dessous, son geste
  TOUT À DROITE du titre, au-dessus du filet (un seul dessin, `GroupLink`) ; aucun décompte
  à côté du titre. Les rubriques s'empilent sur toute la largeur de la zone.

  Une carte (`Surface`) ne sert plus qu'à séparer des TUILES hors d'une fiche : le tableau de
  bord, le portail, les pages d'accès.
*/

/** Le filet doux sous le titre d'une rubrique, à la cote de celui de la colonne. */
export const SECTION_RULE = 'border-b border-border-soft pb-sm';

/*
  QUATRE FORMATS DE RUBRIQUE, ET RIEN D'AUTRE (Louis, 09/12/2026 : « il faut se forcer à limiter
  le nombre de formats […] parfois c'est sur 2 colonnes, parfois sur une seule […] on s'y perd »).
  Indicateurs (`IndicatorsSection`), Champs (`FieldsSection`), Liste (`ListSection`), Tableau
  (`SectionTable`) ; la Galerie des photos (`GallerySection`) est la seule exception. Chacun
  porte la MÊME tête, celle-ci, et dit son format (`data-format`) : un test de l'application
  refuse une rubrique de fiche qui n'en déclare aucun.
*/
export type RecordSectionFormat = 'indicators' | 'fields' | 'list' | 'table' | 'gallery';

/** Une rubrique de fiche : son titre, un filet dessous, son geste à droite, puis son contenu. */
export function RecordSection({ title, actions, children, className, as = 'h2', format, ...props }: {
  title: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  /** Le niveau du titre dans la page ; le dessin ne change pas. */
  as?: 'h2' | 'h3' | 'h4';
  /** Le format de la rubrique ; les pièces de format le posent elles-mêmes. */
  format?: RecordSectionFormat;
} & Omit<React.ComponentPropsWithoutRef<'section'>, 'title'>) {
  return (
    <section
      data-slot="record-section"
      data-format={format}
      aria-label={typeof title === 'string' ? title : undefined}
      className={cn('flex min-w-0 flex-col gap-xs', className)}
      {...props}
    >
      <div className={SECTION_RULE}>
        <GroupTitle title={title} actions={actions} as={as} />
      </div>
      {children}
    </section>
  );
}

/*
  LES CHAMPS EN COLONNES SELON LA LARGEUR (Louis, 09/12/2026 : « dans chacune des rubriques
  […] j'aurais fait 2 colonnes. Sur un très grand écran, 3 colonnes, puis un très très grand
  écran, 4 colonnes »). Des colonnes CSS d'au moins 340 px (`column-width`), si bien que le
  nombre suit la place sans point de rupture : 1 sur un téléphone, 2 sur un portable de 1 440
  px colonne de droite ouverte, 3 à 1 920, 4 à 2 560. Une ligne n'est jamais coupée entre deux
  colonnes (`break-inside: avoid`). Aucun filet entre les lignes, comme dans la colonne ; le
  libellé tombe sur la verticale du titre.

  L'ÉCART DE 64 PX EST UNE COTE, PAS UN GOÛT : `n = (largeur + écart) / (340 + écart)`, et à
  48 px une zone de 2 560 px (1 932 px utiles) prenait CINQ colonnes. À 64, quatre.

  UN BOUTON POSÉ À MÊME LES LIGNES GARDE SES MARGES (15/12/2026, ticket 1246t8z9jeh) : le retrait
  de côté se retire aux lignes, jamais à un `Button` (`data-arq="button"`), dont le texte touchait
  alors les bords. `:where` n'ajoute aucun poids : ce qui gagnait sur `px-0` gagne encore.
*/
const COLONNES =
  // valeur-en-dur-ok: la largeur minimale d'une colonne de champs (Charte)
  'columns-[340px] gap-x-5xl [&>*]:break-inside-avoid [&>*]:border-0 [&>*:where(:not([data-arq=button]))]:px-0 ' +
  '[&>*]:py-[calc((var(--spacing-xl)+var(--spacing-sm)-1lh)/2)]';
/* La colonne du libellé : 190 px, celle de `FieldRow`, pour toute ligne qui se dessine en grille. */
export const FIELD_COLUMNS = `${COLONNES} sm:[&>*]:grid-cols-[190px_minmax(0,1fr)]`;
/** Les mêmes lignes sur une seule colonne étroite (les cotes à côté d'un schéma). */
export const FIELD_COLUMNS_NARROW =
  '[&>*]:border-0 [&>*:where(:not([data-arq=button]))]:px-0 [&>*]:py-[calc((var(--spacing-xl)+var(--spacing-sm)-1lh)/2)] sm:[&>*]:grid-cols-[minmax(0,1fr)_auto] [&>*>div]:whitespace-nowrap';

/** Les lignes d'une rubrique de champs : `FieldRow` ou lignes dessinées, en colonnes selon la largeur. */
export function FieldColumns({ className, narrow = false, ...props }: Div & { narrow?: boolean }) {
  return <div data-slot="field-columns" className={cn(narrow ? FIELD_COLUMNS_NARROW : FIELD_COLUMNS, className)} {...props} />;
}

/*
  LA COLONNE D'INFORMATIONS D'UNE FICHE (Louis, 12/11/2026, d'après les « Record details »
  d'Attio). Rien en carte : une liste de lignes attribut / valeur, sans bordure ni ombre ;
  les groupes se séparent par leur titre de niveau 3 et un espace. Lignes de 32 px, texte de
  13 px, libellé sur 120 px à gauche, précédé d'une petite icône grise quand il y en a une.
*/

/** Un groupe de la colonne : son titre (niveau 3), ses lignes, ses gestes à droite du titre. */
export function DetailGroup({ title, actions, children }: { title: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-label={typeof title === 'string' ? title : undefined} className="flex min-w-0 flex-col gap-xs">
      {/* Un filet doux SOUS le titre, et aucun entre les lignes (Louis, 12/11/2026) : la colonne
          prend de la structure sans devenir une pile de cartes. */}
      {/* 8 px d'air sous le titre (Louis, 12/11/2026 : « trop proche ») ; c'est la colonne qui pose
          le premier titre assez haut pour que ce filet tombe sur celui des onglets secondaires. */}
      <div className="border-b border-border-soft pb-sm">
        <GroupTitle title={title} actions={actions} />
      </div>
      <div className="flex min-w-0 flex-col">{children}</div>
    </section>
  );
}

/*
  LE LIBELLÉ SUR LA PREMIÈRE LIGNE DE SA VALEUR (Louis, 12/11/2026) : une valeur qui passe
  sur deux ou trois lignes (un nom, une adresse email) ne fait plus flotter son libellé au
  milieu. Alignement sur la ligne de base, et un retrait qui garde 32 px à une ligne seule :
  32 px (xl + sm) moins une hauteur de ligne, partagés en haut et en bas.
*/
const LIGNE_DE_32 = FIELD_PAIR.row;

/** Une ligne de la colonne : l'icône et le libellé à gauche (120 px), la valeur à droite. */
export function DetailRow({ icon, label, children }: { icon?: React.ReactNode; label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-slot="detail-row" className={`grid min-h-8 grid-cols-[120px_minmax(0,1fr)] items-baseline gap-sm text-description ${LIGNE_DE_32}`}>
      <span className="flex min-w-0 items-center gap-xs text-text-muted">
        {icon ? <span className="shrink-0 [&_svg]:size-3.5" aria-hidden>{icon}</span> : null}
        <span className="truncate">{label}</span>
      </span>
      <span className="min-w-0 text-text">{children}</span>
    </div>
  );
}

/**
 * Des `FieldRow` au format de la colonne : 120 px de libellé, 32 px de haut, 13 px, sans
 * filet. À poser sur leur conteneur ; elles restent corrigibles en place.
 */
export const DETAIL_FIELD_ROWS =
  'flex min-w-0 flex-col [&>*]:grid [&>*]:min-h-8 [&>*]:grid-cols-[120px_minmax(0,1fr)] [&>*]:items-baseline [&>*]:gap-sm [&>*]:border-0 [&>*:where(:not([data-arq=button]))]:px-0 [&>*]:py-[calc((var(--spacing-xl)+var(--spacing-sm)-1lh)/2)] [&>*]:text-description';

/** Les props communes des pièces de format (`IndicatorsSection`, `FieldsSection`, `ListSection`, `GallerySection`). */
export type SectionProps = {
  /** Le geste (« Voir le plan ») ou le badge de la rubrique, à droite du titre. */
  actions?: React.ReactNode;
  /** Le niveau du titre dans la page ; le dessin ne change pas. */
  as?: 'h2' | 'h3' | 'h4';
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<'section'>, 'title' | 'children'>;
