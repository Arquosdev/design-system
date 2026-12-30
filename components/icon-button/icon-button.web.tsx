'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../_lib/cn';
import { availability, availabilityAttributes, blocksActivation } from '../button/button.logic';
import { INACTIVE_SURFACE } from '../button/button.web';
import { useToast } from '../toast/toast.web';

const iconButton = cva(
  'inline-flex shrink-0 items-center justify-center rounded-control outline-none ' +
    'transition-colors focus-ring ' +
    'disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        // Le même secondaire que `Button` (Louis, 12/11/2026) : une ombre pour contour, le glyphe
        // en couleur de texte. La loupe des fiches et celle des listes se dessinent ainsi pareil.
        outline: 'bg-bg relief-outline text-text shadow-control hover:shadow-control-hover',
        soft: 'bg-info-bg text-on-info-bg hover:opacity-80',
        ghost: 'bg-transparent text-text-muted hover:bg-bg-muted',
        // L'action d'un compositeur : envoyer. Pleine et marine, comme l'avion en
        // papier de myArquos ; l'assistant du web la peignait à la main (10/10/2026).
        // En relief comme le bouton principal (29/12/2026), dans son marine.
        solid: 'border-0 bg-brand relief-brand text-text-on-dark',
      },
      size: {
        // 28 × 28 dans les deux tailles : un bouton d'icône a la hauteur des boutons (12/11/2026).
        sm: 'size-(--arq-control-sm) [&_svg]:size-3.5',
        md: 'size-(--arq-control-sm) [&_svg]:size-3.5',
      },
    },
    defaultVariants: { variant: 'outline', size: 'md' },
  },
);

export interface IconButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'>,
    VariantProps<typeof iconButton> {
  /**
   * Nom accessible du bouton. Obligatoire : sans texte visible, c'est la seule
   * chose qu'un lecteur d'écran peut annoncer.
   */
  label: string;
  icon: React.ReactNode;
  /**
   * Le geste est impossible ICI, MAINTENANT — voir `button.spec.md`, la règle
   * est la même. Le bouton reste focalisable et survolable, donc capable de
   * dire pourquoi.
   */
  inactive?: boolean;
  /**
   * Pourquoi le geste est impossible. Elle s'ajoute au `label` dans l'infobulle
   * plutôt que de le remplacer : sans texte visible, le nom du bouton reste la
   * première chose à annoncer.
   */
  inactiveReason?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, icon, variant, size, className, type, inactive, inactiveReason, disabled, onClick, ...props }, ref) => {
    const state = availability({ inactive, disabled });
    const { announce } = useToast();
    return (
    <button
      ref={ref}
      type={type ?? 'button'}
      aria-label={label}
      // `title` en plus d'`aria-label` : l'un pour les lecteurs d'écran, l'autre
      // pour l'infobulle au survol. Les deux disent la même chose.
      //
      // La raison d'un état inactif s'AJOUTE au nom, elle ne le remplace pas :
      // « Supprimer — le constat est signé » se lit, « le constat est signé »
      // seul laisse chercher de quel bouton il s'agit.
      title={inactiveReason ? `${label} — ${inactiveReason}` : label}
      {...availabilityAttributes(state)}
      onClick={
        blocksActivation(state)
          ? (e: React.MouseEvent<HTMLButtonElement>) => {
              e.preventDefault();
              e.stopPropagation();
              // Le clic dit la raison, comme sur `Button` (30/12/2026, ticket 1246t8zbzhe).
              if (state === 'inactive' && inactiveReason) announce(inactiveReason, { tone: 'error' });
            }
          : onClick
      }
      className={cn(iconButton({ variant, size }), inactive && !disabled && INACTIVE_SURFACE, className)}
      {...props}
    >
      <span aria-hidden="true" className="flex items-center justify-center">
        {icon}
      </span>
    </button>
    );
  },
);
IconButton.displayName = 'IconButton';
