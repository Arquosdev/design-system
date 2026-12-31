import * as React from 'react';

import { duotoneStroke, iconSize } from '../../src/icons';
import { cn } from '../_lib/cn';

/**
 * Un dessin Phosphor en deux tons, reçu en DONNÉES : l'aplat pâle (`null` quand le dessin n'en a
 * pas), puis le trait, dans la grille de 256.
 */
export type IconDrawing = readonly [tint: string | null, line: string];

export interface DrawnIconProps extends Omit<React.SVGProps<SVGSVGElement>, 'role' | 'ref'> {
  drawing: IconDrawing;
  /** Échelon de `iconSize`. Défaut `md` (18). */
  size?: keyof typeof iconSize;
  /** `default`, trait renforcé jusqu'à `lg` ; `subtle`, trait fin. Jamais plein : le dessin ne l'a pas. */
  weight?: 'default' | 'subtle';
  /** Ce que l'icône dit, quand elle le dit seule. Voir `Icon`. */
  label?: string;
}

/**
 * L'icône qu'une PERSONNE a choisie (la liste « Nacelles » d'une entreprise), à côté des rôles d'`Icon`.
 *
 * Le vocabulaire (`src/icons.ts`) dit ce que le PRODUIT nomme ; un choix de l'utilisateur n'y entre pas,
 * et importer tout Phosphor pour le dessiner mettrait 1 500 icônes dans chaque page. L'appelant ne donne
 * donc que les deux tracés. Même taille, même trait, même couleur héritée qu'une `Icon`.
 */
export function DrawnIcon({ drawing, size = 'md', weight = 'default', label, className, ...props }: DrawnIconProps) {
  const [tint, line] = drawing;
  const renfort = duotoneStroke(size, weight);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={iconSize[size]}
      height={iconSize[size]}
      fill="currentColor"
      {...(renfort ? { stroke: 'currentColor', strokeWidth: renfort } : {})}
      data-role="drawn"
      className={cn('shrink-0', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
      {...props}
    >
      {tint ? <path d={tint} opacity="0.2" /> : null}
      <path d={line} />
    </svg>
  );
}
