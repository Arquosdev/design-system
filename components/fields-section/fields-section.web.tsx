'use client';

import * as React from 'react';

import { FieldColumns, RecordSection, type SectionProps } from '../surface/surface.web';

/*
  LES QUATRE FORMATS D'UNE RUBRIQUE DE FICHE (Louis, 09/12/2026, ticket 1246t8z8h9z) : une
  fiche ne connaît que des Indicateurs, des Champs, des Listes et des Tableaux (`SectionTable`),
  plus la Galerie des photos. Chacun porte la tête de `RecordSection` (titre à l'encre
  principale, filet doux dessous, geste ou badge à droite au-dessus du filet) : aucune rubrique
  sans titre. Le contenu part du bord du titre, et un filet n'est jamais plus large que celui
  du titre ; seul le fond de survol d'une ligne déborde.
*/

/* ---------- 2. CHAMPS ---------- */

/**
 * Champs : des paires libellé / valeur (`FieldRow`), en colonnes d'au moins 340 px selon la
 * largeur. Le seul format qui se met en plusieurs colonnes.
 */
export function FieldsSection({ title, actions, as, className, children, ...props }: SectionProps & { title: React.ReactNode }) {
  return (
    <RecordSection title={title} actions={actions} as={as} format="fields" className={className} {...props}>
      <FieldColumns>{children}</FieldColumns>
    </RecordSection>
  );
}
