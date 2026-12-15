'use client';

import * as React from 'react';
import { Dialog as SheetPrimitive } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { aLaSouris } from '../_lib/modalite';
import { ConteneurFlottant } from '../_lib/conteneur-flottant';

/*
  Repris de shadcn/ui (`npx shadcn@latest add sheet`), habillé aux tokens Arquos.
  Les noms exportés et la composition sont ceux de shadcn.

  Deux écarts : les icônes sont en SVG posé, comme partout ici plutôt que via
  `lucide-react` ; et l'animation vient de nos tokens — celle de shadcn s'appuie
  sur `tw-animate-css`, une dépendance de plus pour quatre keyframes.
*/

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content> {
  /** Le bord d'où le panneau entre. Seule la droite est habillée pour l'instant. */
  side?: 'right';
  /**
   * La largeur du panneau.
   *
   * `standard` (460) pour une tâche annexe : quelques champs, une décision.
   * `large` (860) quand le panneau doit montrer le formulaire ET ce qui
   * l'explique — une planche cotée, un tableau à colonnes. En dessous de cette
   * largeur, les repères d'un dessin ne se lisent plus.
   *
   * `double` (1400) quand il pose DEUX formulaires côte à côte, chacun avec
   * ce qu'il regarde : porte cabine et porte palière, armoire et machine.
   *
   * Trois valeurs, pas un nombre libre : une largeur choisie au cas par cas
   * redevient une valeur de design en dur dans l'app, et c'est ce qui est
   * arrivé à la fiche équipement (`w-[860px]` posé à la main).
   */
  size?: 'standard' | 'large' | 'double';
}

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Content>,
  SheetContentProps
>(({ className, children, side = 'right', size = 'standard', onCloseAutoFocus, onOpenAutoFocus, ...props }, ref) => {
  /* Ce qui avait le focus à l'ouverture, lu au premier rendu, avant que le
     panneau ne le prenne. Radix rend le focus au `SheetTrigger` en se fermant ;
     un panneau ouvert par son état n'en a pas, et le focus tombait sur la page
     (exploratoire du 14/10/2026 : « Nouvel immeuble », puis Échap). */
  const [avant] = React.useState<HTMLElement | null>(() =>
    typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null));
  /* Le panneau prête son propre nœud à ce qui flotte dedans : une liste posée
     hors de lui ne défilait plus, il bloque le défilement de tout le reste.
     Voir `conteneur-flottant` (repris de la v2.37.0, #80, le 08/10/2026). */
  const [noeud, setNoeud] = React.useState<HTMLDivElement | null>(null);
  // Le même nœud, lisible dès le montage (l'état n'est relu qu'au rendu suivant).
  const element = React.useRef<HTMLDivElement | null>(null);
  const relier = React.useCallback(
    (el: HTMLDivElement | null) => {
      element.current = el;
      setNoeud(el);
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  return (
  <SheetPrimitive.Portal>
    <SheetPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-(--arq-layer-panneau) bg-brand/15',
        'data-[state=open]:animate-voile-entree data-[state=closed]:animate-voile-sortie',
      )}
    />
    <SheetPrimitive.Content
      ref={relier}
      data-slot="sheet-content"
      data-side={side}
      data-size={size}
      className={cn(
        'fixed inset-y-0 right-0 z-(--arq-layer-panneau) flex h-full max-w-[calc(100vw-32px)] flex-col',
        size === 'double' ? 'w-panel-double' : size === 'large' ? 'w-panel-wide' : 'w-panel',
        // Collé au bord : AUCUN arrondi (12/11/2026), seulement l'ombre des fenêtres.
        'border-l border-border-soft bg-bg shadow-card outline-none',
        // Un tiers au libellé, deux tiers au champ, pour chaque `FieldRow` du panneau (voir sa grille).
        '[--arq-field-cols:minmax(0,1fr)_minmax(0,2fr)]',
        'data-[state=open]:animate-tiroir-entree data-[state=closed]:animate-tiroir-sortie',
        className,
      )}
      {...props}
      /* OUVERT À LA SOURIS, le focus va au panneau lui-même et non à son premier bouton, la
         croix : elle portait un anneau bleu sans qu'on ait touché au clavier (Louis, 12/11/2026,
         panneau « Astreintes »). Au clavier, Radix pose le focus sur le premier élément, comme il
         se doit. Un champ `autoFocus` garde la main : le focus est déjà dans le panneau. */
      onOpenAutoFocus={(e) => {
        onOpenAutoFocus?.(e);
        if (e.defaultPrevented || !aLaSouris()) return;
        e.preventDefault();
        element.current?.focus({ preventScroll: true });
      }}
      onCloseAutoFocus={(e) => {
        onCloseAutoFocus?.(e);
        if (e.defaultPrevented) return;
        // Refermé à la souris : pas de focus rendu, donc pas d'anneau qui reste (voir `modalite`).
        if (aLaSouris()) { e.preventDefault(); return; }
        if (avant && avant.isConnected && avant !== document.body) {
          e.preventDefault();
          avant.focus();
        }
      }}
    >
      <ConteneurFlottant.Provider value={noeud}>{children}</ConteneurFlottant.Provider>
    </SheetPrimitive.Content>
  </SheetPrimitive.Portal>
  );
});
SheetContent.displayName = 'SheetContent';

/**
 * L'en-tête porte sa croix de fermeture (design-eu, 26/09/2026) : vingt panneaux
 * sur vingt-deux n'en avaient pas, alors que Filtres et Colonnes en ont une.
 * `close={false}` pour un panneau qu'on ne doit pas quitter sans répondre.
 */
export function SheetHeader({
  className, children, close = true, ...props
}: React.ComponentProps<'div'> & { close?: boolean }) {
  return (
    <div
      /*
        LA HAUTEUR DU BANDEAU DE TÊTE (`--arq-bandeau-tete`, Louis, 14/11/2026 : « l'en-tête des
        blocs de droite doit avoir la même hauteur que l'en-tête des pages, notamment des
        tableaux ») : le filet du panneau tombe au pixel de celui d'une liste et du nom de
        l'agence, 60 px, bordure comprise. Il tombait à 61. Un plancher : une description
        fait grandir la bande.
      */
      className={cn('flex min-h-(--arq-bandeau-tete) shrink-0 items-center gap-md border-b border-border-soft px-lg py-sm', className)}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {close ? <SheetCloseButton /> : null}
    </div>
  );
}

export const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title
    ref={ref}
    /* La hauteur de la croix, centrée : alignés par le haut, un titre de 18 px et une
       croix de la hauteur d'un contrôle n'avaient pas le même milieu (Recette V2, 1246t8yt213). */
    className={cn('flex min-h-(--arq-control-sm) items-center text-subhead font-semibold text-text', className)}
    {...props}
  />
));
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description
    ref={ref}
    className={cn('mt-xs text-description text-text-muted', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

/** Le corps qui défile. Le panneau, lui, garde son en-tête et son pied en place. */
export function SheetBody({ className, ...props }: React.ComponentProps<'div'>) {
  /* Dans un formulaire de panneau, une liste déroulante prend la largeur de
     sa colonne, comme le champ voisin (design-eu, 26/09/2026) : dix panneaux
     la gardaient à la largeur de son texte, « Divers », « 20 % ». Une largeur
     posée par l'écran ne l'emporte pas : dans un panneau, la règle est la colonne.

     LE MÊME ÉCART ENTRE DEUX CHAMPS, DANS TOUS LES PANNEAUX (Louis, 15/12/2026, ticket
     1246t8z9by2 : « je préfère la première, là où l'écart est un petit peu plus important.
     Quand c'est resserré, c'est pas forcément très lisible »). La boîte qui EMPILE des lignes de
     champ ouvertes (`FieldRow mode="input"`, deux qui se suivent) les écarte de `md` : 12 px
     d'une ligne à l'autre, 20 px d'une case à la suivante avec le retrait `xs` de la ligne.
     Louis a d'abord pris l'écart du barème (24 px d'une case à l'autre), puis l'a trouvé « un peu
     trop » sur trois essais côte à côte : « B. Donc il faut que ce soit aligné partout ». Le corps lui-même ou une section dessinée par l'écran, et quel
     que soit l'écart qu'il y pose : « Nouvel équipement » collait ses lignes (0 px), le
     formulaire déclaré les serrait (4 px). Comme la largeur d'une liste déroulante, un écart posé
     par l'écran ne l'emporte pas. Une boîte qui ne porte qu'UN champ entre d'autres blocs garde
     le sien : c'est l'écart d'un champ à un groupe (« Nouveau rôle », « Nouvel onglet »), que la
     règle ne règle pas. `row-gap` seulement : des champs côte à côte gardent leur écart de
     colonne. */
  return (
    <div
      data-slot="sheet-body"
      className={cn(
        'min-h-0 flex-1 overflow-y-auto px-lg py-base',
        '[&_button[role=combobox]]:w-full',
        className,
        '[&:has(>[data-slot=field-row][data-mode=input]+[data-slot=field-row][data-mode=input])]:gap-y-md',
        '[&_:has(>[data-slot=field-row][data-mode=input]+[data-slot=field-row][data-mode=input])]:gap-y-md',
      )}
      {...props}
    />
  );
}

export function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        /* Les boutons se rangent À DROITE, groupés, le bleu en dernier (Louis, 02/12/2026,
           1246t8z7g5t : « parfois même […] des boutons situés au milieu »). Un geste à part
           (Supprimer, Retirer, Remettre par défaut) va seul à gauche : l'appelant lui pose
           `mr-auto`, c'est la seule disposition qu'il ait à écrire. L'ancien écartement aux
           deux bords mettait Annuler loin de l'action, et le troisième bouton au milieu.
           Sur un téléphone, des boutons qui ne tiennent pas sur une ligne passent à la
           suivante au lieu de sortir du panneau (audit ergonomie du 29/10/2026). */
        // 8 px entre deux boutons voisins (Louis, 12/11/2026, « Composer une page »).
        'flex shrink-0 flex-wrap items-center justify-end gap-sm border-t border-border-soft px-lg py-md',
        className,
      )}
      {...props}
    />
  );
}

/** La croix en haut à droite. À poser dans l'en-tête, à côté du titre. */
export function SheetCloseButton({ className }: { className?: string }) {
  return (
    <SheetPrimitive.Close
      aria-label="Fermer"
      className={cn(
        'grid size-(--arq-control-sm) shrink-0 place-items-center rounded-control text-text-muted outline-none hover:bg-bg-hover',
        'hover:text-text focus-ring',
        className,
      )}
    >
      <Icon role="close" className="size-3.5" aria-hidden />
    </SheetPrimitive.Close>
  );
}
