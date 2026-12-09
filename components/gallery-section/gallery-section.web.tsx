'use client';

import * as React from 'react';

import { RecordSection, type SectionProps } from '../surface/surface.web';

/*
  LES QUATRE FORMATS D'UNE RUBRIQUE DE FICHE (Louis, 09/12/2026, ticket 1246t8z8h9z) : une
  fiche ne connaît que des Indicateurs, des Champs, des Listes et des Tableaux (`SectionTable`),
  plus la Galerie des photos. Chacun porte la tête de `RecordSection` (titre à l'encre
  principale, filet doux dessous, geste ou badge à droite au-dessus du filet) : aucune rubrique
  sans titre. Le contenu part du bord du titre, et un filet n'est jamais plus large que celui
  du titre ; seul le fond de survol d'une ligne déborde.
*/

/* ---------- LA SEULE EXCEPTION : LA GALERIE ---------- */

/**
 * Galerie : des vignettes de photos sous la tête de rubrique (« Toutes les photos » à droite).
 * Réservée aux photos (Louis, 09/12/2026) : une photo se regarde, elle ne se lit pas en ligne.
 */
export function GallerySection({ title, actions, as, className, children, ...props }: SectionProps & { title: React.ReactNode }) {
  return (
    <RecordSection title={title} actions={actions} as={as} format="gallery" className={className} {...props}>
      <div data-slot="gallery" className="flex flex-wrap gap-sm pt-xs">{children}</div>
    </RecordSection>
  );
}
