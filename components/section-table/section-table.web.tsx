'use client';

import * as React from 'react';

import type { IconRole } from '../../src/icons';
import { cn } from '../_lib/cn';
import { GROUP_TITLE } from '../surface/surface.web';
import {
  RecordTable,
  TERTIARY_TABLE_INSET,
  type RecordColumn,
  type RecordTableProps,
} from '../record-table/record-table.web';

/**
 * Une colonne de rubrique : son icône de nature est OBLIGATOIRE.
 *
 * C'est la règle que le type tient à notre place : un en-tête sans icône se
 * voyait sur la fiche équipement à côté de la fiche client, et personne ne
 * l'avait décidé. Le compilateur refuse maintenant l'oubli.
 */
export type SectionColumn<T> = RecordColumn<T> & { icon: IconRole };

export interface SectionTableProps<T> {
  /** Le nom de la rubrique : « Contrats », « États », « Relevés ». */
  title: string;
  /**
   * Le TOTAL, pas le nombre de lignes rendues : « Immeubles 25 » sur un client
   * qui en a trois cents serait un mensonge tranquille. Défaut : `rows.length`.
   */
  count?: number;
  /** Une phrase sous le titre, quand le titre ne suffit pas. */
  description?: React.ReactNode;
  /** À droite du titre : « Ajouter », « Rattacher ». Sous le titre sur un téléphone. */
  actions?: React.ReactNode;
  rows: readonly T[];
  rowKey: (row: T) => string;
  /** La colonne d'identité, avec son icône, comme les autres. */
  identity: RecordTableProps<T>['identity'] & { icon: IconRole };
  columns: readonly SectionColumn<T>[];
  /** Ouvrir l'enregistrement. Absent : l'identité n'est pas cliquable. */
  onOpen?: (row: T) => void;
  /** À la place du tableau quand il n'y a aucune ligne (un `EmptyState`). */
  empty?: React.ReactNode;
  /** Sous le tableau : « 25 sur 300 · Voir tout ». */
  footer?: React.ReactNode;
  /**
   * Trier en cliquant un en-tête : l'état appartient à l'écran (voir `RecordTable`).
   * Les Produits d'un barème se comparent par prix (Thomas, 10/11/2026).
   */
  sort?: RecordTableProps<T>['sort'];
  /** Cocher des lignes pour agir dessus (un devis sur des écarts) : voir `RecordTable`. */
  selection?: RecordTableProps<T>['selection'];
  /** Le détail d'une ligne, déplié sous elle (voir `RecordTable`). */
  detail?: (row: T) => React.ReactNode;
  /** Une bande avant chaque groupe de lignes qui se suivent (l'année). */
  group?: (row: T) => string;
  /** Ce que la bande montre, et ses gestes (voir `RecordTable`). */
  groupContent?: RecordTableProps<T>['groupContent'];
  groupActions?: RecordTableProps<T>['groupActions'];
  /** La ligne choisie : fond d'information et filet bleu à gauche. */
  activeKey?: string | null;
  /** Entre le titre et le tableau : des puces de filtre, un bandeau. */
  toolbar?: React.ReactNode;
  /** Le titre en `h2` par défaut ; `h3` sous une sous-rubrique déjà titrée. */
  headingLevel?: 2 | 3;
  /** La ligne « + » en fin de tableau : le geste de création de l'en-tête (voir `RecordTable`). */
  onAdd?: () => void;
  /** Son nom, en info-bulle et pour le lecteur d'écran : « Nouvelle note ». */
  addLabel?: string;
  /** Pourquoi cette personne n'ajoute pas : la ligne « + » est grisée. */
  addReason?: string;
  /**
   * Secondaire ou tertiaire (voir `TableFormat`, Louis, 18/12/2026). `secondary` : le tableau seul
   * de son onglet, d'un bord à l'autre, sa barre d'outils dans `toolbar`. `tertiary`, le défaut : un
   * tableau parmi d'autres blocs ; le titre et son filet, puis le tableau de la largeur du titre.
   */
  format?: 'secondary' | 'tertiary';
  /** Les gestes d'une ligne, dans la dernière colonne « Actions » (voir `RecordTable`). */
  rowActions?: RecordTableProps<T>['rowActions'];
  className?: string;
}

/**
 * Le tableau d'une rubrique de fiche, SECONDAIRE ou TERTIAIRE (voir `TableFormat`).
 * Secondaire : le titre (sans compte), puis le tableau d'un bord à l'autre de la
 * zone, un filet au-dessus. Tertiaire : voir plus bas.
 *
 * Le modèle est la rubrique Contrats d'une fiche client (Thomas, 09/11/2026 :
 * « on utilise toujours ce tableau »). Il tient en un composant pour que rien
 * ne se règle au cas par cas :
 *
 * - **le retrait de côté va au titre et au pied, pas au tableau** : ses lignes
 *   touchent les bords de la zone, comme la Facturation ;
 * - **un seul filet, au-dessus** : celui du dessous doublait le bas de la zone ;
 * - **la densité est celle des listes**, jamais `compact` : une rubrique se lit,
 *   elle ne se balaie pas comme un export ;
 * - **chaque en-tête porte l'icône de sa nature** (`fieldText`, `fieldNumber`…),
 *   imposée par le type de `columns` et d'`identity`.
 */
export function SectionTable<T>({
  title,
  count,
  description,
  actions,
  rows,
  rowKey,
  identity,
  columns,
  onOpen,
  empty,
  footer,
  sort,
  selection,
  detail,
  group,
  groupContent,
  groupActions,
  activeKey,
  toolbar,
  headingLevel = 2,
  onAdd,
  addLabel,
  addReason,
  format = 'tertiary',
  rowActions,
  className,
}: SectionTableProps<T>) {
  const Titre = headingLevel === 2 ? 'h2' : 'h3';
  /* PLUS DE DÉCOMPTE À CÔTÉ D'UN TITRE, ni de phrase qui décrit le tableau (Louis, 12/11/2026) :
     un tableau de rubrique n'est pas une liste de premier niveau. `count` et `description` sont
     acceptés et ignorés. */
  void count; void description;
  if (format === 'tertiary') {
    /*
      LE TABLEAU TERTIAIRE (Louis, 18/12/2026, ticket 1246t8za4ey) : « un titre, une ligne sous le
      titre et puis le tableau en dessous qui ne prend pas toute la largeur ». Le bloc se pose dans
      la marge de la zone, et le tableau prend la largeur du titre et de son filet (Louis,
      19/12/2026 : « pleine largeur comme le titre au dessus »), sans retrait de plus.
    */
    return (
      <section data-slot="record-section" data-format="table" data-table-format="tertiary" aria-label={typeof title === 'string' ? title : undefined} className={cn('@container flex w-full flex-col px-base pt-xl pb-lg sm:px-xl', className)}>
        <div className="flex flex-wrap items-end justify-between gap-x-md gap-y-xs border-b border-border-soft pb-sm">
          <Titre className={cn('min-w-0', GROUP_TITLE)}>{title}</Titre>
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-sm">{actions}</div> : null}
        </div>
        <div className={cn('flex flex-col', TERTIARY_TABLE_INSET)}>
          {toolbar ? <div className="pt-md">{toolbar}</div> : null}
          {rows.length === 0 && empty ? (
            <div className="pt-md">{empty}</div>
          ) : (
            <RecordTable<T>
              format="tertiary"
              className="mt-sm"
              rows={rows}
              rowKey={rowKey}
              identity={identity}
              columns={columns.map((c) => (c.header ? c : { ...c, icon: undefined }))}
              onOpen={onOpen}
              sort={sort}
              selection={selection}
              detail={detail}
              group={group}
              groupContent={groupContent}
              groupActions={groupActions}
              activeKey={activeKey}
              onAdd={onAdd}
              addLabel={addLabel}
              addReason={addReason}
              rowActions={rowActions}
            />
          )}
          {footer ? <div className="pt-md text-small text-text-muted">{footer}</div> : null}
        </div>
      </section>
    );
  }
  return (
    /* LE TITRE D'UNE RUBRIQUE SANS CARTE (Louis, 09/12/2026, ticket 1246t8z8h9z, Att_10) : le
       même que celui d'une rubrique de champs (`RecordSection`) : titre au niveau de la colonne,
       geste tout à droite, un filet doux dessous. Ce filet est le haut du tableau, d'un bord à
       l'autre ; sans tableau (l'état vide, une barre d'outils), il passe sous le titre. */
    <section data-slot="record-section" data-format="table" data-table-format="secondary" aria-label={typeof title === 'string' ? title : undefined} className={cn('@container flex w-full flex-col pt-xl pb-lg', className)}>
      <div className={cn(
        'flex flex-wrap items-end justify-between gap-x-md gap-y-xs px-base pb-sm sm:px-xl',
        (toolbar || (rows.length === 0 && empty)) && 'border-b border-border-soft',
      )}>
        <Titre className={cn('min-w-0', GROUP_TITLE)}>{title}</Titre>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-sm">{actions}</div> : null}
      </div>

      {toolbar ? <div className="px-base pt-md sm:px-xl">{toolbar}</div> : null}

      {rows.length === 0 && empty ? (
        <div className="px-base pt-md sm:px-xl">{empty}</div>
      ) : (
        <RecordTable<T>
          format="secondary"
          className={cn('border-t border-border-soft', toolbar && 'mt-md')}
          rows={rows}
          rowKey={rowKey}
          identity={identity}
          /* Une colonne sans en-tête (les gestes d'une ligne) ne montre pas d'icône seule. */
          columns={columns.map((c) => (c.header ? c : { ...c, icon: undefined }))}
          onOpen={onOpen}
          sort={sort}
          selection={selection}
          detail={detail}
          group={group}
          groupContent={groupContent}
          groupActions={groupActions}
          activeKey={activeKey}
          /* La ligne « + » discrète en fin de tableau, façon Airtable (Louis, 13/11/2026). */
          onAdd={onAdd}
          addLabel={addLabel}
          addReason={addReason}
          rowActions={rowActions}
        />
      )}

      {footer ? <div className="px-base pt-md text-small text-text-muted sm:px-xl">{footer}</div> : null}
    </section>
  );
}
