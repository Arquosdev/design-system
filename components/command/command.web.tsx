'use client';

import * as React from 'react';
import { Command as CommandPrimitive } from 'cmdk';
import { Dialog } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { sansAnneauALaSouris } from '../_lib/modalite';

/*
  Repris de shadcn/ui (`npx shadcn@latest add command`), habillé aux tokens
  Arquos. Les noms exportés et la composition sont ceux de shadcn : un extrait
  de leur documentation se colle ici sans retouche.

  Deux écarts assumés :
  - `CommandDialog` s'appuie directement sur la primitive Radix `Dialog` plutôt
    que sur le composant Dialog de shadcn, que le design system n'a pas encore.
  - Les icônes sont en SVG posé, comme partout ailleurs ici. Ajouter
    `lucide-react` pour une loupe serait une deuxième convention d'icônes.
*/

/**
 * Deux tailles, et la raison n'est pas cosmétique.
 *
 * Ces pièces ont été dessinées pour la palette ⌘K : six cent soixante pixels
 * de large, une entrée de cinquante-deux pixels de haut, du texte de sous-titre
 * et des retraits de seize. Posées dans un menu de deux cent quatre-vingts
 * pixels, elles débordent — l'invite se coupe, et dix lignes remplissent
 * l'écran.
 *
 * `Combobox` avait déjà rencontré le problème et l'avait contourné en
 * s'adressant directement à la primitive `cmdk`, ce que sa fiche explique. La
 * taille est maintenant déclarée plutôt que contournée, et le contournement
 * peut disparaître le jour où quelqu'un y reviendra.
 *
 * `default` est la palette, `sm` un menu. La taille se pose UNE FOIS sur
 * `Command` et descend à ses pièces : la poser cellule par cellule laisserait
 * une entrée de palette au-dessus d'une liste de menu.
 */
export type CommandSize = 'default' | 'sm';

const TailleCommand = React.createContext<CommandSize>('default');

/**
 * Déclarer la taille sans passer par `Command`.
 *
 * `Combobox` s'adresse directement à la primitive `cmdk` — il lui faut son
 * propre champ de saisie et son propre ancrage — donc il ne pouvait pas hériter
 * de la taille, et ses entrées rendaient à la densité de la PALETTE : trente-six
 * pixels de haut, retraits de seize. C'est ce que Louis a vu le 30/08/2026 :
 * « je les trouve grossiers, avec un padding de tous les côtés inutile ».
 *
 * Le commentaire ci-dessus annonçait que le contournement disparaîtrait « le
 * jour où quelqu'un y reviendra ». C'est ce jour.
 */
export function CommandSizeProvider({
  size,
  children,
}: {
  size: CommandSize;
  children: React.ReactNode;
}) {
  return <TailleCommand.Provider value={size}>{children}</TailleCommand.Provider>;
}

export function Command({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & { size?: CommandSize }) {
  return (
    <TailleCommand.Provider value={size}>
      <CommandPrimitive
        data-slot="command"
        data-size={size}
        className={cn('flex h-full w-full flex-col overflow-hidden rounded-block bg-bg text-text', className)}
        {...props}
      />
    </TailleCommand.Provider>
  );
}

export function CommandDialog({
  title,
  open,
  onOpenChange,
  children,
  className,
  ...command
}: {
  /** Nom du dialogue pour les lecteurs d'écran. Jamais affiché. */
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
} & Omit<React.ComponentProps<typeof CommandPrimitive>, 'children' | 'className'>) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* valeur-en-dur-ok: le flou du voile de la palette */}
        <Dialog.Overlay className="fixed inset-0 z-(--arq-layer-plein-ecran) bg-brand/15 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={undefined}
          // Refermée à la souris, le focus ne revient pas sur la recherche : pas d'anneau qui reste.
          onCloseAutoFocus={sansAnneauALaSouris()}
          className={cn(
            // valeur-en-dur-ok: largeur de la palette ⌘K
            'fixed top-[calc(var(--spacing-5xl)+var(--spacing-2xl))] left-1/2 z-(--arq-layer-plein-ecran) w-[660px] max-w-[calc(100vw-32px)] -translate-x-1/2',
            'overflow-hidden rounded-lg bg-bg shadow-pop outline-none',
            className,
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Command {...command}>{children}</Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  const taille = React.useContext(TailleCommand);
  return (
    <div
      className={cn(
        'flex items-center border-b border-border-soft',
        taille === 'sm' ? 'gap-sm px-sm' : 'gap-md px-base',
      )}
    >
      {/* 14 px à la densité d'un menu (Louis, 12/11/2026), 16 dans la palette. */}
      <Icon role="search" size={taille === 'sm' ? 'xs' : 'sm'} className="shrink-0 text-text-muted" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'w-full bg-transparent font-normal text-text outline-none',
          // `min-w-0` : sans lui l'entrée garde sa largeur intrinsèque, la
          // boîte déborde, et c'est l'invite qui se coupe.
          'min-w-0',
          taille === 'sm' ? 'h-(--arq-control-md) text-small' : 'h-[calc(var(--arq-control-lg)+var(--spacing-xs))] text-small',
          'placeholder:text-text-muted',
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  const taille = React.useContext(TailleCommand);
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      /*
        `overscroll-contain` : arrivée en bout de liste, la molette s'arrête là.
        Sans lui elle poursuit sur la surface du dessous — dans un panneau qui
        défile, celle-ci emmène l'ancre et la liste paraît sauter (vu le
        04/09/2026 sur la fenêtre de complétion de la fiche).
      */
      className={cn(
        'scroll-py-sm overflow-x-hidden overflow-y-auto overscroll-contain py-xs',
        /*
          Un menu ne monte pas à quatre cents pixels : dix agences y
          rempliraient l'écran.

          **Et la borne tombe sur un nombre entier de lignes.** Une entrée
          coupée en deux se lit comme un défaut, même quand elle sert d'indice
          de défilement : Louis l'a signalé le 30/08/2026 sur le sélecteur
          d'agence.

          **Et il tombe EXACTEMENT, plus au pixel près.** L'entrée valait 23,59 px
          — la hauteur d'une ligne de `small`, plus quatre — donc aucun multiple
          n'était entier et la borne restait approchée. Elle porte maintenant une
          hauteur minimale de 24, et le compte se pose : 11 × 24 + 4 + 4 en haut
          et en bas = 272.
        */
        /* Neuf entrées entières et les deux retraits de 4, comptés sur la hauteur d'un contrôle : la borne suit l'échelle. */
        // valeur-en-dur-ok: hauteurs de la liste de la palette, en entrées entières
        taille === 'sm' ? 'max-h-[calc(9*var(--arq-control-sm)+var(--spacing-sm))]' : 'max-h-[430px]',
        className,
      )}
      {...props}
    />
  );
}

export function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  const taille = React.useContext(TailleCommand);
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn(
        'text-center text-small text-text-muted',
        taille === 'sm' ? 'px-sm py-sm' : 'px-base py-xl',
      )}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  const taille = React.useContext(TailleCommand);
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'overflow-hidden text-text',
        /* L'intitulé suit la taille comme le reste : à `sm`, il était retiré
           de seize pixels pendant que ses propres entrées l'étaient de douze,
           et il ajoutait de la respiration en haut d'un menu dont tout le
           propos est de ne pas respirer. */
        taille === 'sm'
          ? '[&_[cmdk-group-heading]]:px-sm [&_[cmdk-group-heading]]:pt-xs [&_[cmdk-group-heading]]:pb-xxs'
          : '[&_[cmdk-group-heading]]:px-base [&_[cmdk-group-heading]]:pt-md [&_[cmdk-group-heading]]:pb-xxs',
        '[&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium',
        '[&_[cmdk-group-heading]]:text-text-muted',
        className,
      )}
      {...props}
    />
  );
}

export function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const taille = React.useContext(TailleCommand);
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        'flex cursor-pointer items-center text-small outline-none select-none',
        /*
          `min-h` et non `h` : une entrée dont le libellé passe à la ligne doit
          grandir. Vingt-quatre est la hauteur naturelle d'une ligne de `small`
          plus ses deux `xxs`, arrondie au pixel — ce qui rend la borne de la
          liste exactement divisible, et donc jamais coupée en deux.
        */
        /* La hauteur d'une entrée de menu (Louis, 12/11/2026), comme le sélecteur d'agence. */
        taille === 'sm' ? 'min-h-(--arq-control-sm) gap-sm px-sm py-xxs text-description' : 'gap-base px-base py-sm',
        'data-[selected=true]:bg-info-bg',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('h-px bg-border-soft', className)}
      {...props}
    />
  );
}

