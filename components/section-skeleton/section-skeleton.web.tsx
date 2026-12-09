import * as React from 'react';

import { cn } from '../_lib/cn';
import { Skeleton } from '../skeleton/skeleton.web';
import { FIELD_COLUMNS, SECTION_RULE, type RecordSectionFormat } from '../surface/surface.web';

/*
  UN CHARGEMENT REPRODUIT LA PAGE CHARGÉE (Louis, 09/12/2026, ticket 1246t8z8h9z) : une fiche
  qui charge montre les rubriques qui arrivent, dans leur format, sans carte. Chaque squelette
  porte la tête de `RecordSection` (un trait de titre, le filet doux dessous) et le corps de son
  format, aux mêmes pièces que la rubrique chargée : les colonnes de `FieldColumns`, les lignes
  et les filets de `ListRow`, la rangée de `IndicatorsSection`. Tout part de la même verticale,
  et la page ne saute pas quand le contenu arrive. Un seul gris, celui de `Skeleton`.
*/

const LARGEURS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-3/5', 'w-4/5'];
const largeur = (i: number) => LARGEURS[i % LARGEURS.length];

/** La tête d'une rubrique qui charge : un trait à la place du titre, le filet de titre dessous. */
function Tete({ titre = 'w-32' }: { titre?: string }) {
  return (
    <div className={SECTION_RULE}>
      {/* La hauteur d'une ligne de titre (14 px), pour que le filet tombe où il tombera. */}
      <div className="flex h-[1lh] items-center text-small-bold">
        <Skeleton className={cn('h-md', titre)} />
      </div>
    </div>
  );
}

function Indicateurs({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap gap-y-md [&>*]:min-w-[9rem] [&>*]:flex-1 [&>*]:px-base [&>*:first-child]:pl-0 [&>*:not(:first-child)]:border-l [&>*:not(:first-child)]:border-border-soft">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-xs py-xs">
          <Skeleton className="h-sm w-1/2" />
          <Skeleton className="h-base w-2/3" />
        </div>
      ))}
    </div>
  );
}

function Champs({ count }: { count: number }) {
  return (
    <div className={FIELD_COLUMNS}>
      {Array.from({ length: count }, (_, i) => (
        // Une paire libellé / valeur, dans les colonnes et à la hauteur d'une ligne de champ.
        <div key={i} className="grid grid-cols-1 items-center gap-x-md text-description">
          <span className="flex h-[1lh] items-center"><Skeleton className="h-sm w-28" /></span>
          <span className="flex h-[1lh] items-center"><Skeleton className={cn('h-sm', largeur(i))} /></span>
        </div>
      ))}
    </div>
  );
}

function Liste({ count }: { count: number }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-md border-b border-border-soft py-md last:border-b-0">
          <span className="flex flex-col gap-xs">
            <Skeleton className={cn('h-md', largeur(i))} />
            <Skeleton className="h-sm w-1/3" />
          </span>
          <Skeleton className="h-base w-16" />
        </li>
      ))}
    </ul>
  );
}

function Tableau({ count }: { count: number }) {
  return (
    <div className="flex flex-col">
      {/* La ligne d'en-tête, puis une ligne de tableau par élément (36 px, celle de `SkeletonRows`). */}
      {Array.from({ length: count + 1 }, (_, i) => (
        <div key={i} className="grid h-9 grid-cols-[2fr_1fr_1fr_1fr] items-center gap-base border-b border-border-soft">
          {[0, 1, 2, 3].map((c) => <Skeleton key={c} className={cn(i === 0 ? 'h-sm w-1/2' : 'h-sm', i === 0 ? '' : largeur(i + c))} />)}
        </div>
      ))}
    </div>
  );
}

function Galerie({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap gap-sm">
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className="aspect-[3/4] w-24" />)}
    </div>
  );
}

const CORPS: Record<RecordSectionFormat, (p: { count: number }) => React.ReactElement> = {
  indicators: Indicateurs,
  fields: Champs,
  list: Liste,
  table: Tableau,
  gallery: Galerie,
};

const PAR_DEFAUT: Record<RecordSectionFormat, number> = { indicators: 4, fields: 6, list: 3, table: 4, gallery: 6 };

export interface SectionSkeletonProps {
  /** Le format de la rubrique qui arrive. */
  format: RecordSectionFormat;
  /** Combien d'éléments : indicateurs, champs, lignes ou vignettes. */
  count?: number;
  className?: string;
}

/** Une rubrique de fiche qui charge, dans son format : sa tête, puis le corps de ce format. */
export function SectionSkeleton({ format, count, className }: SectionSkeletonProps) {
  const Corps = CORPS[format];
  return (
    <div aria-hidden="true" data-slot="section-skeleton" data-format={format} className={cn('flex min-w-0 flex-col gap-xs', className)}>
      <Tete titre={format === 'indicators' ? 'w-24' : 'w-32'} />
      <Corps count={count ?? PAR_DEFAUT[format]} />
    </div>
  );
}

export interface RecordSkeletonProps {
  /** Les rubriques qui arrivent, dans l'ordre ; par défaut des Champs puis une Liste. */
  sections?: ReadonlyArray<RecordSectionFormat | SectionSkeletonProps>;
  /** Ce que le lecteur d'écran entend, jamais affiché. */
  label?: string;
  className?: string;
}

/**
 * Le contenu d'une fiche qui charge : ses rubriques empilées, 32 px entre deux, comme la page
 * chargée. Les marges sont celles de l'appelant (la zone de la fiche).
 */
export function RecordSkeleton({ sections = ['fields', 'list'], label = 'Chargement', className }: RecordSkeletonProps) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-2xl', className)}>
      <span className="sr-only">{label}</span>
      {sections.map((s, i) => {
        const p = typeof s === 'string' ? { format: s } : s;
        return <SectionSkeleton key={i} {...p} />;
      })}
    </div>
  );
}
