'use client';

import * as React from 'react';
import { DropdownMenu as MenuPrimitive } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.web';
import { cn } from '../_lib/cn';
import { sansAnneauALaSouris } from '../_lib/modalite';
import { useConteneurFlottant } from '../_lib/conteneur-flottant';

/*
  UN MENU À LA DENSITÉ D'UN MENU : contenant arrondi 8, ombre de fenêtre, 4 px de rembourrage ;
  entrées de 28 px en 13 px, EN TEXTE SEUL (ticket 1246t8z9gn1) ; une entrée destructive rouge,
  isolée en bas après un séparateur. Deux signes seulement : la coche d'un choix (`selected`) et
  le chevron d'un sous-menu.

  `Menu`, `MenuTrigger` et `MenuContent` sont le `DropdownMenu` de Radix : rôles `menu` et
  `menuitem`, flèches, Début et Fin, frappe d'une lettre, Échap, focus rendu à la gâchette.
  `MenuItem`, `MenuSeparator`, `MenuLabel` et `MenuSub` y prennent leur rôle d'eux-mêmes.
  Posées dans un `PopoverContent` (la composition d'avant), les entrées gardent leur dessin et
  répondent aux flèches haut et bas, sans les rôles d'un menu : à remplacer par `MenuContent`.
*/

/** Vrai sous un `MenuContent` : les pièces du menu y prennent les primitives de Radix. */
const DansUnMenu = React.createContext(false);

/**
 * Les classes du contenant d'un menu, posées par `MenuContent` (et à poser sur un `PopoverContent`
 * dans la composition d'avant) : 224 px au moins, et il grandit avec sa plus longue entrée jusqu'à 320 px.
 */
export const MENU_CONTENT = 'w-max min-w-56 max-w-80 p-xs';

/** Le menu lui-même : ouvert ou fermé, comme `Popover` (`open`, `onOpenChange`, `defaultOpen`). */
export const Menu = MenuPrimitive.Root;
/** Ce qui ouvre le menu, le plus souvent un `Button` en `asChild`. */
export const MenuTrigger = MenuPrimitive.Trigger;

export interface MenuContentProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.Content> {}

/** Le contenant d'un menu : le dessin de `PopoverContent` et `MENU_CONTENT`, les rôles d'un menu. */
export const MenuContent = React.forwardRef<React.ComponentRef<typeof MenuPrimitive.Content>, MenuContentProps>(
  ({ className, align = 'start', sideOffset = 4, onCloseAutoFocus, children, ...props }, ref) => {
    // Dans un panneau, le menu se pose dans le panneau (voir `conteneur-flottant`).
    const conteneur = useConteneurFlottant();
    return (
      <MenuPrimitive.Portal container={conteneur ?? undefined}>
        <MenuPrimitive.Content
          ref={ref}
          align={align}
          sideOffset={sideOffset}
          className={cn(SURFACE, 'max-h-(--radix-dropdown-menu-content-available-height)', MENU_CONTENT, className)}
          onCloseAutoFocus={sansAnneauALaSouris(onCloseAutoFocus)}
          {...props}
        >
          <DansUnMenu.Provider value>{children}</DansUnMenu.Provider>
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    );
  },
);
MenuContent.displayName = 'MenuContent';

/** Le dessin d'une fenêtre flottante, celui de `PopoverContent`. */
const SURFACE =
  'z-(--arq-layer-flottant) overflow-y-auto rounded-block bg-bg text-text shadow-pop outline-none data-[state=open]:animate-voile-entree';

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
  'outline-none hover:bg-bg-muted focus-visible:bg-bg-muted data-[highlighted]:bg-bg-muted ' +
  'disabled:cursor-not-allowed disabled:text-text-subtle disabled:hover:bg-transparent';

/** La coche de l'entrée choisie, au bout de la ligne. */
function Coche() {
  return <Icon role="check" size="sm" className="ml-auto size-3.5 shrink-0 text-primary" aria-hidden data-menu-coche="" />;
}

/**
 * Hors d'un `MenuContent`, les flèches haut et bas, Début et Fin passent d'une entrée à l'autre
 * du même contenant.
 */
function parcourir(e: React.KeyboardEvent<HTMLElement>) {
  const pas = { ArrowDown: 1, ArrowUp: -1, Home: 'debut', End: 'fin' } as const;
  const geste = pas[e.key as keyof typeof pas];
  if (geste === undefined) return;
  const boite = e.currentTarget.closest('[data-radix-popper-content-wrapper]') ?? e.currentTarget.parentElement;
  const entrees = [...(boite?.querySelectorAll<HTMLElement>('[data-slot=menu-item]:not(:disabled)') ?? [])];
  const ici = entrees.indexOf(e.currentTarget);
  if (ici < 0 || entrees.length < 2) return;
  e.preventDefault();
  const n = entrees.length;
  const cible = geste === 'debut' ? 0 : geste === 'fin' ? n - 1 : (ici + geste + n) % n;
  entrees[cible].focus();
}

/** Une entrée de menu : 28 px, 13 px, en texte seul. */
export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  ({ selected, destructive, href, className, children, type, onKeyDown, ...reste }, ref) => {
    const dansUnMenu = React.useContext(DansUnMenu);
    // `icon` et `gutter` ne sont plus des props : passées par un appelant d'avant, elles ne tombent pas sur le DOM.
    const { icon: _icon, gutter: _gutter, ...props } = reste as typeof reste & { icon?: unknown; gutter?: unknown };
    void _icon; void _gutter;
    const classes = cn(ENTREE, destructive && 'text-danger', className);
    const choix = selected === undefined ? {} : { role: 'menuitemradio', 'aria-checked': selected };
    const surTouche = dansUnMenu ? onKeyDown : (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (!e.defaultPrevented) parcourir(e);
    };
    const contenu = (
      <>
        <span className="min-w-0 truncate">{children}</span>
        {selected ? <Coche /> : null}
      </>
    );
    const entree = href ? (
      // Les autres attributs suivent l'entrée, lien compris (un `data-*` qu'un test cherche).
      <a
        href={href}
        className={classes}
        data-slot="menu-item"
        {...choix}
        {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        onKeyDown={surTouche as unknown as React.KeyboardEventHandler<HTMLAnchorElement>}
      >
        {contenu}
      </a>
    ) : (
      <button ref={ref} type={type ?? 'button'} className={classes} data-slot="menu-item" {...choix} {...props} onKeyDown={surTouche}>
        {contenu}
      </button>
    );
    if (!dansUnMenu) return entree;
    return (
      <MenuPrimitive.Item asChild disabled={props.disabled}>
        {entree}
      </MenuPrimitive.Item>
    );
  },
);
MenuItem.displayName = 'MenuItem';

/** Un filet fin entre deux groupes d'entrées. */
export function MenuSeparator({ className }: { className?: string }) {
  const classes = cn('-mx-xs my-xs h-px bg-border-soft', className);
  if (React.useContext(DansUnMenu)) return <MenuPrimitive.Separator className={classes} />;
  return <div role="separator" className={classes} />;
}

/**
 * Le titre d'un groupe d'entrées (ticket 1246t8z8pza) : « Exporter » sur les Visites range
 * « Visites » et « Registre de sécurité », chacun avec ses trois formats. En légende, gris, au
 * retrait des entrées : il nomme le groupe, il ne se clique pas.
 */
export function MenuLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  if (React.useContext(DansUnMenu)) {
    return (
      <MenuPrimitive.Label className={cn('px-sm pb-xxs pt-xs text-caption font-semibold text-text-muted', className)}>
        {children}
      </MenuPrimitive.Label>
    );
  }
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
  /** Hors d'un `MenuContent` seulement : le côté où le sous-menu s'ouvre, à gauche par défaut. Dans un `MenuContent`, il s'ouvre où il y a la place. */
  side?: 'left' | 'right';
  /** Ouvert ou fermé, quand le menu parent tient l'état (un seul sous-menu ouvert à la fois). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Une entrée qui ouvre un sous-menu : l'entrée porte le geste commun, le sous-menu ses
 * variantes (« Exporter » › Excel, CSV, PDF, Photos). Il s'ouvre au survol, au clic ou aux
 * flèches ; l'entrée reste grisée tant qu'il est ouvert, et le chevron au bout dit qu'il y a
 * une suite.
 */
export function MenuSub({ label, children, side = 'left', open, onOpenChange }: MenuSubProps) {
  const dansUnMenu = React.useContext(DansUnMenu);
  const conteneur = useConteneurFlottant();
  const [interne, setInterne] = React.useState(false);
  const ouvert = open ?? interne;
  const changer = (v: boolean) => {
    if (open === undefined) setInterne(v);
    onOpenChange?.(v);
  };
  const entree = (
    <span className="flex items-center justify-between gap-base">
      {label}
      <Icon role="next" size="sm" className="size-3.5 shrink-0 text-text-muted" aria-hidden data-menu-chevron="" />
    </span>
  );

  if (dansUnMenu) {
    // Radix l'ouvre du côté où il y a la place, à droite d'abord ; la flèche droite l'ouvre, la gauche le ferme.
    return (
      <MenuPrimitive.Sub open={ouvert} onOpenChange={changer}>
        <MenuPrimitive.SubTrigger
          className={cn(ENTREE, '[&>span]:flex-1 data-[state=open]:bg-bg-muted')}
          data-slot="menu-item"
        >
          {entree}
        </MenuPrimitive.SubTrigger>
        <MenuPrimitive.Portal container={conteneur ?? undefined}>
          <MenuPrimitive.SubContent
            sideOffset={8}
            className={cn(SURFACE, 'max-h-(--radix-dropdown-menu-content-available-height)', MENU_CONTENT, 'min-w-0')}
          >
            {children}
          </MenuPrimitive.SubContent>
        </MenuPrimitive.Portal>
      </MenuPrimitive.Sub>
    );
  }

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
          {entree}
        </MenuItem>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align="start"
        sideOffset={8}
        // À la largeur de ses entrées : « Excel », « Photos » n'ont pas besoin de 224 px.
        className={cn(MENU_CONTENT, 'min-w-0')}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
