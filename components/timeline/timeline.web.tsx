'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';

/*
  UNE SUITE D'ÉTAPES, DANS L'ORDRE, ET CELLE OÙ L'ON EN EST (ticket 1246t8z7nv7, le
  « Parcours » d'une fiche ; Louis, 03/12/2026). Le modèle est le suivi de commande
  d'IKEA, relevé sur Refero : une étape faite tient sur UNE ligne grise, seule celle
  où l'on attend quelque chose se détaille, ce qui reste à venir est en creux.

  Louis a écarté deux versions avant celle-ci : une trop chargée (un titre, un
  sous-titre, une étiquette et une phrase sur chaque étape), puis des lignes de
  champ, parce qu'il veut VOIR la chronologie. D'où la règle du composant : le détail
  n'appartient qu'à l'étape en cours.
*/

/**
 * L'état d'une étape.
 *
 * - `done` : faite, une ligne grise et une pastille pleine ;
 * - `current` : celle où l'on attend quelque chose, la seule détaillée ;
 * - `upcoming` : à venir, une pastille en creux et un trait en pointillés ;
 * - `dropped` : abandonnée en route (un devis refusé), une pastille en creux ;
 * - `end` : la fin d'une suite arrêtée (« Parcours clos : … »).
 */
export type TimelineState = 'done' | 'current' | 'upcoming' | 'dropped' | 'end';

export interface TimelineStep {
  /** Unique dans la suite. */
  key: string;
  state: TimelineState;
  /** La nature de l'étape : « Devis », « Facture ». */
  label: string;
  /** Ce qui la nomme : « n° 20551 », « Porte palière ». Un lien si `href` est donné ; sans nom, la nature porte le lien. */
  name?: string;
  href?: string;
  /** L'étape qu'on regarde : son nom n'est pas un lien, et `hereLabel` le suit. */
  here?: boolean;
  /** Ce qui suit le nom d'une étape abandonnée : « refusé ». */
  note?: string;
  /** Le statut de l'étape en cours, un `StatusBadge` en général. Ignoré sur les autres. */
  status?: React.ReactNode;
  /** Le détail de l'étape en cours : « Au tour de Laura Marchand ». Ignoré sur les autres. */
  detail?: React.ReactNode;
  /** Le détail appelle l'attention : personne n'a la main, par exemple. */
  alert?: boolean;
  /**
   * Ce qui vit DANS l'étape, une petite ligne chacun, sous elle et sans pastille : les devis
   * d'une affaire (« Devis n° 20592 · accepté »). Affiché quel que soit l'état.
   */
  items?: TimelineItem[];
}

/** Une pièce qui vit dans une étape : sa nature, son nom (un lien si `href`), et ce qui le suit. */
export interface TimelineItem {
  key: string;
  /** « Devis ». */
  label: string;
  /** « n° 20592 ». Un lien si `href` est donné ; sans nom, la nature porte le lien. */
  name?: string;
  href?: string;
  /** « accepté ». */
  note?: string;
}

export interface TimelineProps {
  steps: TimelineStep[];
  /** Ce que la suite dit à un lecteur d'écran. */
  label?: string;
  /** Ce qui suit le nom de l'étape qu'on regarde. */
  hereLabel?: string;
  /** Comment un nom se rend en lien. Défaut : une ancre ; une app à routeur passe le sien. */
  link?: React.ElementType;
  className?: string;
}

/** Ce qu'un lecteur d'écran entend de l'état, puisque la pastille ne se lit pas. */
const ETAT_DIT: Record<TimelineState, string> = {
  done: 'fait',
  current: 'en cours',
  upcoming: 'à venir',
  dropped: 'abandonné',
  end: 'fin',
};

/** La pastille. Le trait qui part dessous est plein, ou pointillé vers ce qui reste à venir. */
function Pastille({ state }: { state: TimelineState }) {
  return (
    <span
      aria-hidden
      className={cn(
        'shrink-0 rounded-full',
        state === 'current' && 'size-3 bg-primary ring-3 ring-info-bg',
        state === 'done' && 'size-2 bg-success',
        state === 'end' && 'size-2 bg-text-subtle',
        state === 'upcoming' && 'size-2 border border-border bg-bg',
        state === 'dropped' && 'size-2 border border-text-subtle bg-bg',
      )}
    />
  );
}

/**
 * Une suite d'étapes reliées par un trait, chacune sur sa ligne, l'étape en cours
 * détaillée. Il ne décide de rien : ni quelles étapes existent, ni laquelle est en
 * cours, ni qui a la main. Cela appartient à l'application.
 */
export function Timeline({
  steps,
  label = 'Parcours',
  hereLabel = 'cette fiche',
  link: Lien = 'a',
  className,
}: TimelineProps) {
  return (
    <ol aria-label={label} className={cn('flex min-w-0 flex-col', className)}>
      {steps.map((e, rang) => {
        const suivante = steps[rang + 1];
        const enCours = e.state === 'current';
        // Le nom : la fiche qu'on regarde n'est pas un lien, elle mènerait ici.
        const nom = e.here
          ? (e.name ? <><span className="font-medium text-text">{e.name}</span><span className="text-text-muted"> · {hereLabel}</span></> : <span className="text-text-muted">{hereLabel}</span>)
          : !e.name ? null
            : e.href ? <Lien href={e.href} className="rounded-control font-medium text-primary hover:underline focus-ring">{e.name}</Lien>
              : <span className="font-medium text-text">{e.name}</span>;
        // Sans nom, c'est la nature qui mène à la fiche : un lien ne se perd pas faute de nom.
        const libelle = !e.name && e.href && !e.here
          ? <Lien href={e.href} className="rounded-control text-primary hover:underline focus-ring">{e.label}</Lien>
          : e.label;
        return (
          <li
            key={e.key}
            aria-current={enCours ? 'step' : undefined}
            className="grid grid-cols-[var(--spacing-base)_minmax(0,1fr)] gap-x-sm"
          >
            {/* La gouttière : la pastille au milieu de la première ligne, puis le trait vers la suivante. */}
            <span className="flex flex-col items-center">
              <span className={cn('flex shrink-0 items-center', enCours ? 'h-[var(--text-small--line-height)]' : 'h-[var(--text-description--line-height)]')}>
                <Pastille state={e.state} />
              </span>
              {suivante ? (
                // bordure: frise — le trait relie deux étapes, il ne sépare pas deux contenants ; le doux ne se voyait plus.
                <span aria-hidden className={cn('w-0 flex-1 border-l border-border', suivante.state === 'upcoming' && 'border-dashed')} />
              ) : null}
            </span>

            <span className={cn('flex min-w-0 flex-col gap-xs', suivante ? (enCours ? 'pb-base' : 'pb-sm') : null)}>
              <span className="sr-only">{ETAT_DIT[e.state]} : </span>
              {enCours ? (
                <>
                  <span className="text-small font-semibold text-text">{libelle}</span>
                  {nom || e.status ? (
                    <span className="flex min-w-0 flex-wrap items-center gap-xs text-description">{nom}{e.status}</span>
                  ) : null}
                  {e.detail ? (
                    <span className={cn('text-description', e.alert ? 'font-medium text-on-warning-bg' : 'text-text-muted')}>{e.detail}</span>
                  ) : null}
                </>
              ) : e.state === 'upcoming' ? (
                <span className="truncate text-description text-text-muted">{e.label}</span>
              ) : (
                <span className="truncate text-description text-text-muted">
                  {libelle}{nom ? <> · {nom}</> : null}{e.note ? <> · {e.note}</> : null}
                </span>
              )}
              {e.items?.length ? (
                <ul className="flex min-w-0 flex-col">
                  {e.items.map((p) => (
                    <li key={p.key} className="truncate text-description text-text-muted">
                      {p.name ? <>{p.label}{' '}</> : null}
                      {p.href
                        ? <Lien href={p.href} className="rounded-control font-medium text-primary hover:underline focus-ring">{p.name ?? p.label}</Lien>
                        : p.name ? <span className="font-medium text-text">{p.name}</span> : p.label}
                      {p.note ? <> · {p.note}</> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
