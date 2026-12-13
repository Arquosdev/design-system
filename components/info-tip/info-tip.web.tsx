'use client';

import * as React from 'react';
import { Tooltip as TooltipPrimitive } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { useConteneurFlottant } from '../_lib/conteneur-flottant';
import { duration } from '../../src/motion';

/*
  L'AIDE D'UN CHAMP OU D'UN TITRE, EN BULLE (Louis, 13/12/2026, ticket 1246t8z94wh).

  « La règle normalement c'est une petite bulle d'info à côté du label, à droite du
  label, avec, si tu passes la souris dessus, en survol, ça affiche une bulle en
  couleur foncée […] Et bien ce serait bien de faire ça partout. » Une note grise posée
  sous un champ (« Proposée en journée au secteur… ») se lisait comme une phrase qui
  décrit, et alourdissait chaque panneau : l'explication se cherche quand on en a
  besoin, elle ne s'impose pas.

  Trois façons de l'ouvrir, et aucune n'est en trop :
  - le SURVOL, pour la souris ;
  - le FOCUS au clavier (Tab), pour qui ne pointe pas ;
  - le CLIC (ou le toucher, sur une tablette), parce qu'un écran tactile n'a pas de
    survol : Radix referme la bulle au clic sur sa gâchette, on l'en empêche.

  Le texte vit AUSSI dans un nœud masqué que le bouton cite en `aria-describedby`,
  toujours présent : le lecteur d'écran l'annonce avec le bouton, bulle ouverte ou non.
  `describedById` permet à l'appelant de le citer depuis le contrôle qu'il explique.
*/

export interface InfoTipProps {
  /** Le texte de l'aide. Court : une ou deux phrases. */
  children: React.ReactNode;
  /** Ce que l'aide explique, pour nommer le bouton : « Aide : Technicien ». */
  label: React.ReactNode;
  /** L'`id` du texte masqué, à citer dans l'`aria-describedby` du contrôle expliqué. */
  describedById?: string;
  className?: string;
}

export function InfoTip({ children, label, describedById, className }: InfoTipProps) {
  const genere = React.useId();
  const idTexte = describedById ?? `${genere}-aide`;
  const [ouverte, setOuverte] = React.useState(false);
  const conteneur = useConteneurFlottant();
  const nom = typeof label === 'string' ? `Aide : ${label}` : 'Aide';

  return (
    <TooltipPrimitive.Provider delayDuration={duration.rapide} skipDelayDuration={duration.lent}>
      <TooltipPrimitive.Root open={ouverte} onOpenChange={setOuverte}>
        <TooltipPrimitive.Trigger asChild>
          <button
            type="button"
            data-slot="info-tip"
            aria-label={nom}
            aria-describedby={idTexte}
            // Un clic (ou un toucher) ouvre et garde ouvert : `preventDefault` saute la
            // fermeture que Radix pose sur le clic de la gâchette.
            onClick={(e) => {
              e.preventDefault();
              setOuverte(true);
            }}
            className={cn(
              'inline-flex size-base shrink-0 items-center justify-center rounded-full align-middle',
              'text-text-subtle outline-none hover:text-text-muted focus-ring',
              ouverte && 'text-text-muted',
              className,
            )}
          >
            <Icon role="info" size="xs" />
          </button>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={conteneur ?? undefined}>
          <TooltipPrimitive.Content
            data-slot="info-tip-bubble"
            side="top"
            align="start"
            sideOffset={4}
            collisionPadding={8}
            // La copie que Radix réserve au lecteur d'écran doublerait le texte masqué.
            aria-hidden
            className={cn(
              // La surface sombre du toast et de la barre de sélection : `text` en fond, `textOnDark` en encre.
              'z-(--arq-layer-flottant) max-w-[min(320px,var(--radix-tooltip-content-available-width))]',
              'rounded-block bg-text px-sm py-xs text-caption text-text-on-dark shadow-pop',
              'text-pretty break-words data-[state=delayed-open]:animate-voile-entree data-[state=instant-open]:animate-voile-entree',
            )}
          >
            {children}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
      <span id={idTexte} className="sr-only">{children}</span>
    </TooltipPrimitive.Provider>
  );
}
