'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.web';
import { cn } from '../_lib/cn';

/*
  UN MENU À LA DENSITÉ D'UN MENU (Louis, 12/11/2026). Le contenant est un `PopoverContent`
  (arrondi 8, ombre de fenêtre, un seul contour) avec `MENU_CONTENT` (4 px de rembourrage) ;
  chaque entrée fait 28 px en 13 px. Une entrée destructive est rouge, isolée en bas après un
  séparateur.

  TOUT MENU EST EN TEXTE SEUL (Louis, 15/12/2026, ticket 1246t8z9gn1 : « il faut les enlever […]
  une cohérence globale »). Le menu « Actions » d'une fiche l'était depuis le 09/12/2026 (ticket
  1246t8z8mg4 : les icônes « ça fait un peu jouet alors qu'on est sur un outil pro »), mais par un
  `gutter={false}` que chaque appelant devait penser à poser : les menus qui l'avaient oublié (un
  onglet du tableau de bord, « Nouvelle intervention », l'export, le compte) gardaient leurs icônes.
  La règle est donc ICI, et `MenuItem` n'a plus de prop `icon`. Deux signes seulement restent : la
  coche au bout de l'entrée choisie d'un choix (`selected`, comme le menu de l'app Claude), et le
  chevron d'un sous-menu.
*/

/**
 * Les classes du contenant d'un menu : à poser sur `PopoverContent`. 224 px au moins, et il grandit
 * avec sa plus longue entrée jusqu'à 320 px (09/12/2026, ticket 1246t8z8mg4 : « Actions » range
 * désormais les gestes d'un onglet, et « Déclarer une facture faite ailleurs » s'y coupait).
 */
export const MENU_CONTENT = 'w-max min-w-56 max-w-80 p-xs';

export interface MenuItemProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Une entrée d'un CHOIX (la largeur d'un widget, un type de contrat) : `true` pose la coche au
   * bout de la ligne et `aria-checked`. Le seul signe qu'une entrée de menu porte : aucune icône
   * devant un libellé (ticket 1246t8z9gn1).
   */
  selected?: boolean;
  /** Un geste qui détruit : rouge, et posé en bas après un `MenuSeparator`. */
  destructive?: boolean;
  /** Un lien plutôt qu'un bouton. */
  href?: string;
  children: React.ReactNode;
}

const ENTREE =
  'flex h-(--arq-control-sm) w-full items-center gap-sm rounded-control px-sm text-left text-description text-text ' +
  'outline-none hover:bg-bg-muted focus-visible:bg-bg-muted ' +
  'disabled:cursor-not-allowed disabled:text-text-subtle disabled:hover:bg-transparent';

/** La coche de l'entrée choisie, au bout de la ligne. */
function Coche() {
  return <Icon role="check" size="sm" className="ml-auto size-3.5 shrink-0 text-primary" aria-hidden data-menu-coche="" />;
}

/** Une entrée de menu : 28 px, 13 px, en texte seul. */
export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  ({ selected, destructive, href, className, children, type, ...reste }, ref) => {
    /* `icon` et `gutter` ne sont plus des props : un appelant d'avant qui les passe encore les
       voit refusées par le typage, et elles ne tombent pas sur le DOM pour autant. */
    const { icon: _icon, gutter: _gutter, ...props } = reste as typeof reste & { icon?: unknown; gutter?: unknown };
    void _icon; void _gutter;
    const classes = cn(ENTREE, destructive && 'text-danger', className);
    const choix = selected === undefined ? {} : { role: 'menuitemradio', 'aria-checked': selected };
    if (href) {
      return (
        // Les autres attributs suivent l'entrée, lien compris (un `data-*` qu'un test cherche).
        <a href={href} className={classes} {...choix} {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
          <span className="min-w-0 truncate">{children}</span>
          {selected ? <Coche /> : null}
        </a>
      );
    }
    return (
      <button ref={ref} type={type ?? 'button'} className={classes} {...choix} {...props}>
        <span className="min-w-0 truncate">{children}</span>
        {selected ? <Coche /> : null}
      </button>
    );
  },
);
MenuItem.displayName = 'MenuItem';

/** Un filet fin entre deux groupes d'entrées. */
export function MenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cn('-mx-xs my-xs h-px bg-border-soft', className)} />;
}

/**
 * Le titre d'un groupe d'entrées (ticket 1246t8z8pza) : « Exporter » sur les Visites range
 * « Visites » et « Registre de sécurité », chacun avec ses trois formats. En légende, gris, au
 * retrait des entrées : il nomme le groupe, il ne se clique pas.
 */
export function MenuLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="presentation" className={cn('px-sm pb-xxs pt-xs text-caption font-semibold text-text-muted', className)}>
      {children}
    </div>
  );
}

export interface MenuSubProps {
  /** Le geste commun, sur l'entrée : « Exporter ». */
  label: React.ReactNode;
  /** Les variantes : des `MenuItem`. */
  children: React.ReactNode;
  /** Le côté où le sous-menu s'ouvre ; à gauche par défaut, un menu d'en-tête étant au bord droit. */
  side?: 'left' | 'right';
  /** Ouvert ou fermé, quand le menu parent tient l'état (un seul sous-menu ouvert à la fois). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * UNE ENTRÉE QUI OUVRE UN SOUS-MENU (Louis, 14/12/2026 : « un bouton exporter avec un petit
 * chevron […] qui ouvre un autre truc, en 2 temps […] Comme fait Claude »). L'entrée porte le
 * geste commun, le sous-menu ses variantes : « Exporter » › Excel, CSV, PDF, Photos. Il s'ouvre
 * au survol, au clic, ou par les flèches gauche et droite ; l'entrée reste grisée tant qu'il est
 * ouvert, et le chevron au bout dit qu'il y a une suite.
 */
export function MenuSub({ label, children, side = 'left', open, onOpenChange }: MenuSubProps) {
  const [interne, setInterne] = React.useState(false);
  const ouvert = open ?? interne;
  const changer = (v: boolean) => {
    if (open === undefined) setInterne(v);
    onOpenChange?.(v);
  };
  return (
    <Popover open={ouvert} onOpenChange={changer}>
      <PopoverTrigger asChild>
        <MenuItem
          aria-haspopup="menu"
          aria-expanded={ouvert}
          // Le libellé prend la ligne, le chevron se pose au bout.
          className={cn('[&>span]:flex-1', ouvert && 'bg-bg-muted')}
          onPointerEnter={() => changer(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); changer(true); }
          }}
        >
          <span className="flex items-center justify-between gap-base">
            {label}
            <Icon role="next" size="sm" className="size-3.5 shrink-0 text-text-muted" aria-hidden data-menu-chevron="" />
          </span>
        </MenuItem>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align="start"
        sideOffset={8}
        // À la largeur de ses entrées : « Excel », « Photos » n'ont pas besoin de 224 px.
        className={cn(MENU_CONTENT, 'min-w-0')}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
