'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { SURFACE_A_PLAT, useFlatSurfaces } from '../_lib/flat-surfaces';

/**
 * Base shadcn/ui (`new-york`), habillée aux tokens Arquos.
 *
 * Composition plutôt que props : `Card` + `CardHeader` + `CardContent`, comme
 * chez shadcn. Un extrait de leur documentation fonctionne tel quel.
 *
 * `CardHeader` s'écarte du leur sur un point : il pose la barre teintée de la
 * fiche Arquos — titre en gras, précision à droite — au lieu d'un simple bloc
 * espacé. C'est la personnalisation qu'on assume, et c'est exactement ce que
 * shadcn attend qu'on fasse d'un composant copié.
 */
export const Card = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => {
    const aPlat = useFlatSurfaces();
    return (
      <div
        ref={ref}
        className={cn(
          'overflow-hidden rounded-block bg-card text-card-foreground shadow-surface',
          aPlat && SURFACE_A_PLAT,
          className,
        )}
        {...props}
      />
    );
  },
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => {
    const aPlat = useFlatSurfaces();
    return (
    <div
      ref={ref}
      className={cn(
        /* Le titre à gauche, les gestes à droite, et la MÊME marge en haut, en bas et à gauche
           du titre (Louis, 02/12/2026 : « il faut avoir la sensation que les marges haut, bas, et
           gauche du titre de la carte sont les mêmes »). Ce que l'œil mesure est l'écart aux
           LETTRES : l'interligne ajoute 4 à 5 px au-dessus et au-dessous des capitales, donc 12 px
           en haut et en bas se lisent comme les 16 px de gauche. Un bouton est plus haut que le
           titre : il se pose dans `CardActions`, qui le rentre dans la ligne au lieu de l'élargir. */
        'flex items-center gap-md border-b border-border-soft px-base py-md',
        // À plat : la tête n'est plus séparée du corps, le filet est en haut du bloc.
        aPlat && 'border-b-0 bg-transparent pt-base pb-xs',
        className,
      )}
      {...props}
    />
    );
  },
);
CardHeader.displayName = 'CardHeader';

/**
 * Les gestes d'une tête de carte, à droite. Une marge négative rentre un bouton
 * de 28 px dans la ligne d'un titre de 20 : la tête garde ses marges.
 */
export const CardActions = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('-my-xs ml-auto flex shrink-0 items-center gap-xs', className)} {...props} />
  ),
);
CardActions.displayName = 'CardActions';

export const CardTitle = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<'span'>>(
  ({ className, ...props }, ref) => {
    const aPlat = useFlatSurfaces();
    return <span ref={ref} className={cn('text-small font-bold text-foreground', aPlat && 'text-body font-semibold', className)} {...props} />;
  },
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn('text-caption text-text-muted', className)} {...props} />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-base', className)} {...props} />
  ),
);
CardContent.displayName = 'CardContent';

/**
 * Contenu sans padding, pour une liste qui touche les bords de la carte.
 * shadcn n'a pas d'équivalent ; la fiche en a besoin partout.
 */
export const CardList = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn(className)} {...props} />,
);
CardList.displayName = 'CardList';

export const CardFooter = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center border-t border-border-soft px-base py-md', className)}
      {...props}
    />
  ),
);
CardFooter.displayName = 'CardFooter';
