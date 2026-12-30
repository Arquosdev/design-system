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

/* ---------- 1. INDICATEURS ---------- */

/**
 * Indicateurs : UNE rangée de chiffres clés, séparés par des traits verticaux, titrée
 * « Indicateurs », au plus une par onglet et en tête. La période va dans le libellé du chiffre
 * (« Facturé sur 12 mois »), jamais dans le titre.
 */
export function IndicatorsSection({ actions, as, className, children, ...props }: SectionProps) {
  return (
    <RecordSection title="Indicateurs" actions={actions} as={as} format="indicators" className={className} {...props}>
      <div
        data-slot="indicators"
        className="flex flex-wrap gap-y-md [&>*]:min-w-[9rem] [&>*]:flex-1 [&>*]:px-base [&>*:first-child]:pl-0 [&>*:not(:first-child)]:border-l [&>*:not(:first-child)]:border-border-soft"
      >
        {children}
      </div>
    </RecordSection>
  );
}

const VALUE_TONES = { default: 'text-text', danger: 'text-danger', success: 'text-success' } as const;
const DOTS = { success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger-mark' } as const;

/** Un chiffre clé : son libellé, le grand chiffre, une sous-ligne. */
export function Indicator({ label, value, caption, tone = 'default', dot, action }: {
  label: React.ReactNode;
  /** Déjà mis en forme (« 99,95 % », « 30 nov. »). */
  value: React.ReactNode;
  caption?: React.ReactNode;
  /** `danger` : hors de son objectif, et seulement alors en couleur. */
  tone?: keyof typeof VALUE_TONES;
  /** Un point de couleur devant la valeur : un état. */
  dot?: keyof typeof DOTS;
  /** Un geste sous le chiffre (« Planifier la visite »). */
  action?: React.ReactNode;
}) {
  return (
    <div data-slot="indicator" className="flex min-w-0 flex-col gap-xxs py-xs">
      <span className="text-caption text-text-muted">{label}</span>
      <span className={cn('flex items-center gap-sm text-subhead tabular-nums', VALUE_TONES[tone])}>
        {dot ? <span aria-hidden className={cn('size-2 shrink-0 rounded-full', DOTS[dot])} /> : null}
        {value}
      </span>
      {caption ? <span className="text-caption text-text-muted">{caption}</span> : null}
      {action ? <div className="pt-xs">{action}</div> : null}
    </div>
  );
}
