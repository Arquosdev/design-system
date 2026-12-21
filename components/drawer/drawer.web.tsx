'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { rendreLeFocus } from '../_lib/modalite';
import { ConteneurFlottant } from '../_lib/conteneur-flottant';

export interface DrawerProps {
  /** Ce que le tiroir règle : « Filtres », « Colonnes ». */
  title: string;
  /** Une ligne sous le titre : ce qui est actif, ce qui est affiché. */
  detail?: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Le bouton discret, à gauche : « Tout réinitialiser », « Par défaut ». */
  secondary?: React.ReactNode;
  /** L'action attendue, à droite : « Appliquer ». */
  primary?: React.ReactNode;
  className?: string;
}

/**
 * Un panneau qui s'ouvre sur le côté pour régler ce qu'on regarde.
 *
 * **Il ne se pose pas sur la page mais sur la zone de contenu**, dont il prend
 * toute la hauteur : la navigation reste visible. Son parent doit donc être `relative`.
 *
 * **Une boîte de dialogue NON modale** (le `Dialog` de Radix, `modal={false}`) : le focus y entre
 * à l'ouverture et revient à ce qui l'a ouvert à la fermeture ; Échap et un clic dehors ferment,
 * sans rien appliquer. Il n'a pas de voile gris : on voit la liste qu'on règle.
 *
 * **Un clic dehors ferme ET agit, sauf sur la zone qu'il couvre** (Louis, 20/12/2026 : le
 * panneau doit « se fermer d'un clic ailleurs, comme avant »). Modal, il bloquait toute la page,
 * et il fallait un premier clic pour le fermer avant de pouvoir cliquer le rail. Sur la zone de
 * contenu, un calque transparent avale le clic : un clic à côté d'un réglage ne doit jamais
 * ouvrir une ligne de la liste qu'on est en train de filtrer.
 *
 * **Le pied est toujours là**, même quand le corps défile : ce qui applique le
 * réglage ne doit pas se chercher.
 *
 * Monté, il est ouvert : l'appelant le monte et le démonte, et `onClose` dit qu'il faut le démonter.
 */
export function Drawer({
  title,
  detail,
  onClose,
  children,
  secondary,
  primary,
  className,
}: DrawerProps) {
  const [noeud, setNoeud] = React.useState<HTMLDivElement | null>(null);
  /* Ce qui l'a ouvert : monté à l'ouverture, il le lit au premier rendu. Sans `Trigger`, le
     `Dialog` de Radix ne sait pas où rendre le focus, et il tombait sur la page. */
  const [origine] = React.useState<HTMLElement | null>(() =>
    typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null));

  return (
    <DialogPrimitive.Root open modal={false} onOpenChange={(ouvert) => { if (!ouvert) onClose(); }}>
      {/* Le calque de la zone : transparent, il reçoit le clic qui ferme (par Radix, au clic dehors)
          pour que ce clic n'atteigne pas la liste derrière. Le rail, hors de la zone, reste cliquable. */}
      <div aria-hidden data-slot="drawer-calque" className="absolute inset-0 z-(--arq-layer-panneau) cursor-default" />
      {/* Sans portail : il reste dans la zone de contenu, son parent `relative`. */}
      <DialogPrimitive.Content
        ref={setNoeud}
        data-slot="drawer"
        {...(detail ? {} : { 'aria-describedby': undefined })}
        onCloseAutoFocus={(e) => {
          if (!origine || !origine.isConnected || origine === document.body) return;
          e.preventDefault();
          rendreLeFocus(origine);
        }}
        className={cn(
          // Au rang des panneaux, sous ce qui flotte : un menu ouvert dedans passe au-dessus. Bornée à son
          // conteneur : sur un téléphone, sa largeur le poussait hors de l'écran.
          'absolute inset-y-0 right-0 z-(--arq-layer-panneau) flex w-panel max-w-full flex-col',
          // Collé au bord : un filet de 1 px à gauche et une ombre légère, jamais l'anneau d'une fenêtre.
          'border-l border-border-soft bg-bg shadow-card outline-none',
          className,
        )}
      >
        {/* La hauteur du bandeau de tête, comme `SheetHeader` : le filet tombe sur celui de la liste derrière. */}
        <div className="flex min-h-(--arq-bandeau-tete) shrink-0 items-center gap-md border-b border-border-soft px-lg py-sm">
          <div className="min-w-0 flex-1">
            <DialogPrimitive.Title className="text-subhead font-semibold text-text">{title}</DialogPrimitive.Title>
            {detail ? (
              <DialogPrimitive.Description className="mt-xxs truncate text-small text-text-muted">
                {detail}
              </DialogPrimitive.Description>
            ) : null}
          </div>
          <DialogPrimitive.Close
            aria-label="Fermer"
            className="grid size-(--arq-control-sm) shrink-0 place-items-center rounded-control text-text-muted outline-none hover:bg-bg-hover hover:text-text focus-ring"
          >
            <Icon role="close" className="size-3.5" aria-hidden />
          </DialogPrimitive.Close>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-lg overflow-y-auto px-lg py-base">
          <ConteneurFlottant.Provider value={noeud}>{children}</ConteneurFlottant.Provider>
        </div>

        {(secondary || primary) && (
          <div className="flex shrink-0 items-center justify-between gap-md border-t border-border-soft px-lg py-md">
            <span>{secondary}</span>
            <span>{primary}</span>
          </div>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Root>
  );
}

/** Un groupe de réglages dans un tiroir, avec son intitulé. */
export function DrawerSection({
  title,
  detail,
  separated,
  children,
}: {
  title: string;
  detail?: string;
  /** Un trait au-dessus. À poser dès la deuxième section. */
  separated?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-[calc(var(--spacing-sm)+var(--spacing-xxs))]',
        separated && 'border-t border-border-soft pt-base',
      )}
    >
      <div className="flex items-baseline gap-sm">
        <span className="text-overline font-bold uppercase text-text-muted">
          {title}
        </span>
        {detail && <span className="text-caption text-text-muted">{detail}</span>}
      </div>
      {children}
    </div>
  );
}
