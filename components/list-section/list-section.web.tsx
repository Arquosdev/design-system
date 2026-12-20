'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { RecordSection, type SectionProps } from '../surface/surface.web';

/*
  LES QUATRE FORMATS D'UNE RUBRIQUE DE FICHE (Louis, 09/12/2026, ticket 1246t8z8h9z) : une
  fiche ne connaît que des Indicateurs, des Champs, des Listes et des Tableaux (`SectionTable`),
  plus la Galerie des photos. Chacun porte la tête de `RecordSection` (titre à l'encre
  principale, filet doux dessous, geste ou badge à droite au-dessus du filet) : aucune rubrique
  sans titre. Le contenu part du bord du titre, et un filet n'est jamais plus large que celui
  du titre ; seul le fond de survol d'une ligne déborde.
*/

/* ---------- 3. LISTE ---------- */

/**
 * Liste : une ligne par élément, TOUJOURS sur une seule colonne (« À traiter », « Contrôles
 * réglementaires », « Dans la maintenance »). Jamais de tuiles ni de grille de liens.
 */
export function ListSection({ title, actions, as, className, children, ...props }: SectionProps & { title: React.ReactNode }) {
  return (
    <RecordSection title={title} actions={actions} as={as} format="list" className={className} {...props}>
      <ListRows>{children}</ListRows>
    </RecordSection>
  );
}

/** Les lignes d'une liste, seules : quand la rubrique pose autre chose au-dessus (un bandeau). */
export function ListRows({ className, ...props }: React.ComponentPropsWithoutRef<'ul'>) {
  return <ul data-slot="record-list" className={cn('m-0 flex list-none flex-col p-0', className)} {...props} />;
}

export interface ListRowProps {
  title: React.ReactNode;
  /** La sous-ligne, en gris. */
  caption?: React.ReactNode;
  /** À droite : un badge, un lien bleu ou un chevron. */
  end?: React.ReactNode;
  /** La ligne entière mène ailleurs : un lien ou un bouton de l'app (`Link`), avec ses props. */
  as?: React.ElementType;
  [prop: string]: unknown;
}

/**
 * Une ligne de liste : son titre, sa sous-ligne, son badge, son lien ou son chevron à droite.
 * NI ICÔNE NI FILET (Louis, 09/12/2026 : l'icône « ça ne sert pas à grand chose » ; « il y a
 * trop de lignes […] ça complique la lecture ») : le seul filet d'une rubrique est celui de son
 * titre, et les lignes se séparent par leur espace. Quand la ligne entière se clique, son fond
 * de survol déborde de part et d'autre.
 */
export function ListRow({ title, caption, end, as: Element, className, ...props }: ListRowProps & { className?: string }) {
  const interactive = Boolean(Element);
  const Inner = (Element ?? 'div') as React.ElementType;
  return (
    <li data-slot="list-row">
      <Inner
        className={cn(
          'relative isolate grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-md py-sm text-left',
          // valeur-en-dur-ok: empilement local, le fond de survol sous la ligne
          interactive && 'outline-none focus-ring before:absolute before:inset-y-0 before:-inset-x-sm before:-z-10 before:rounded-control hover:before:bg-bg-muted',
          className as string | undefined,
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-small text-text">{title}</span>
          {caption ? <span className="truncate text-caption text-text-muted">{caption}</span> : null}
        </span>
        {end ? <span className="flex shrink-0 items-center gap-sm">{end}</span> : <span />}
      </Inner>
    </li>
  );
}
