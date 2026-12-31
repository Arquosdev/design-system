'use client';

import '../_lib/modalite';
import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { type IconRole } from '../../src/icons';
import { NavDot } from '../nav-list/nav-list.web';
import { cn } from '../_lib/cn';
import { marqueGlissante, useGlissement } from '../_lib/glissement';

export interface Segment {
  id: string;
  label: string;
  count?: number | string;
  /** Un dessin devant le libellé, quand le mot seul ne suffit pas à distinguer
   *  deux vues — « Liste » et « Carte » se lisent mieux avec. */
  icon?: IconRole;
  /**
   * Un point rouge après le libellé, comme sur le téléphone : il y a quelque chose à y regarder. Passer
   * `false`, et non rien, quand il peut paraître : sa place est alors gardée, et la piste ne bouge pas.
   */
  alerte?: boolean;
}

export interface SegmentedTabsProps {
  segments: readonly Segment[];
  /** Le segment courant. Vide (`''` ou `null`) : rien n'est choisi, la question attend sa réponse. */
  value: string | null;
  onChange: (id: string) => void;
  /** Ce que ce groupe sépare, pour l'annoncer aux lecteurs d'écran. */
  ariaLabel: string;
  /**
   * `view` (défaut) : on change de vue, le groupe s'annonce en onglets. `choice` : on répond à une
   * question d'un formulaire (« Produit du catalogue / Nom libre »), le groupe s'annonce en boutons
   * radio. Le dessin est le même.
   */
  kind?: 'view' | 'choice';
  /** `equal` (défaut) : des parts égales. `content` : chaque segment part de sa largeur de texte. */
  fit?: 'equal' | 'content';
  className?: string;
}

export function SegmentedTabs({
  segments,
  value,
  onChange,
  ariaLabel,
  kind = 'view',
  fit = 'equal',
  className,
}: SegmentedTabsProps) {
  /* LE CHOIX SE VOIT AU CLIC (15/12/2026) : quand l'appelant change de vue par l'adresse
     (« Liste / Carte / Photos » des listes), la nouvelle valeur n'arrivait qu'à la réponse du
     routeur, une seconde plus tard en développement, et le segment glissait après coup. Le
     segment visé s'allume tout de suite, le temps que l'appelant suive ; s'il refuse le choix,
     le segment revient au sien. */
  const [courant, viser] = React.useOptimistic(value);
  const choix = kind === 'choice';
  const piste = React.useRef<HTMLDivElement>(null);
  const choisir = (id: string) => React.startTransition(() => { viser(id); onChange(id); });

  // Les flèches déplacent la sélection ET le focus : c'est ce qu'un lecteur d'écran attend d'un
  // groupe d'onglets comme d'un groupe radio. On part du segment qui a le focus, pas du segment
  // courant : tant que rien n'est choisi, il n'y en a pas.
  const auClavier = (e: React.KeyboardEvent) => {
    const pas = e.key === 'ArrowRight' || (choix && e.key === 'ArrowDown') ? 1
      : e.key === 'ArrowLeft' || (choix && e.key === 'ArrowUp') ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const boutons = Array.from(piste.current?.querySelectorAll<HTMLElement>('[data-segment]') ?? []);
    const i = boutons.findIndex((b) => b === document.activeElement);
    if (i < 0) return;
    const j = (i + pas + segments.length) % segments.length;
    boutons[j]?.focus();
    choisir(segments[j].id);
  };
  const rienDeChoisi = !segments.some((s) => s.id === courant);

  /* LE SEGMENT BLANC GLISSE (Louis, 15/12/2026, ticket 1246t8z9byf) : il est dessiné une seule fois
     sous les segments et passe du choix quitté au choix pris, au rythme de la barre du bas de
     myArquos. Tant qu'il n'est pas mesuré (rendu du serveur), le segment courant porte son fond. */
  const place = useGlissement(piste, courant, {
    trouver: choix ? (r) => r.querySelector<HTMLElement>('[aria-checked="true"]') : undefined,
  });
  const marque = marqueGlissante(place, 'xy');

  return (
    <div
      ref={piste}
      role={choix ? 'radiogroup' : 'tablist'}
      aria-label={ariaLabel}
      onKeyDown={auClavier}
      /* `flex-wrap` : quand la place manque, un segment passe à la ligne SOUS les autres plutôt
         que de sortir de son conteneur. « Qui s'en charge » (« Moi, maintenant » / « Quelqu'un
         d'autre ») sortait de 5 px du panneau « Nouvelle demande », dans la colonne d'un
         `FieldRow` (ticket 1246t8z8ppv, 09/12/2026). Avec la place, rien ne change. */
      className={cn('relative flex min-w-0 max-w-full flex-wrap gap-xxs rounded-control bg-bg-muted p-xxs', className)}
    >
      <span aria-hidden="true" data-role="segment-glissant" style={marque.style} className={cn(marque.className, 'rounded-control bg-bg shadow-card')} />
      {segments.map((segment, rang) => {
        const active = segment.id === courant;
        return (
          <button
            key={segment.id}
            type="button"
            data-segment=""
            {...(choix ? { role: 'radio', 'aria-checked': active } : { role: 'tab', 'aria-selected': active })}
            // Un seul segment est atteignable au Tab ; les flèches font le reste. Tant que rien
            // n'est choisi, c'est le premier : sinon le groupe ne s'atteindrait pas au clavier.
            tabIndex={active || (rienDeChoisi && rang === 0) ? 0 : -1}
            onClick={() => choisir(segment.id)}
            className={cn(
              // `flex-1` et non la largeur du texte : sinon la piste tressaute
              // d'un onglet à l'autre quand les libellés sont inégaux.
              // `relative` : le segment se peint au-dessus du fond blanc qui glisse dessous.
              'relative flex h-[calc(var(--arq-control-sm)-var(--spacing-xs))] flex-1 items-center justify-center gap-xs rounded-control px-[calc(var(--spacing-sm)+var(--spacing-xxs))] text-caption outline-none [&_svg]:size-3.5',
              // Un libellé ne se coupe jamais en deux lignes : « Tous les
              // champs » rendait « Tous les / champs », et la piste doublait de
              // hauteur. C'est le SEGMENT entier qui passe à la ligne quand la
              // place manque (`flex-wrap` de la piste), jamais son libellé.
              'whitespace-nowrap',
              fit === 'content' && 'flex-auto',
              segment.alerte !== undefined && 'px-base',
              // Et jamais plus étroit que son contenu. `flex-1` partage la
              // place en parts égales, y compris quand elle manque : l'onglet
              // se retrouvait plus court que son texte, qui débordait alors sur
              // le compteur — « Tous les champs239 », collés. `min-w-fit` pose
              // le plancher ; la part égale ne joue qu'au-dessus.
              'min-w-fit',
              // Le focus au clavier seulement : après un clic, même redonné par le script, pas
              // d'anneau (`data-modalite`, comme les onglets de `RecordRail`, Louis, 13/11/2026).
              'focus-ring [:root[data-modalite=pointeur]_&]:focus-visible:outline-none',
              // Même règle que `NavList` : un segment au repos est en `medium`,
              // le segment courant garde `semibold`. Les deux composants se
              // touchent en haut du rail, un écart de graisse entre eux se
              // verrait tout de suite.
              active
                ? cn('font-semibold text-text', !place && 'bg-bg shadow-card')
                : 'font-medium text-text-muted',
            )}
          >
            {segment.icon && <Icon role={segment.icon} className="size-4 shrink-0" aria-hidden />}
            {/*
              Le libellé est doublé d'un fantôme en `semibold`, superposé dans
              la même cellule de grille. C'est lui qui donne sa largeur au
              segment : sans ça, la largeur se calcule sur la graisse COURANTE,
              et le segment qui devient actif — donc plus gras — ne rentre plus
              dans la place qu'il occupait. Il se coupait alors en deux lignes,
              ce qui se voyait sur « Face 1 » à côté de « Face 2 ».
            */}
            <span className="grid grid-cols-1 grid-rows-1 place-items-center">
              <span className="col-start-1 row-start-1">{segment.label}</span>
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1 font-semibold"
              >
                {segment.label}
              </span>
            </span>
            {segment.count !== undefined && segment.count !== '' ? (
              <span
                className={cn(
                  // Un compte en DM Sans 500, ses chiffres alignés, même dans le segment courant.
                  'font-medium tabular-nums',
                  active ? 'text-brand' : 'text-text-muted',
                )}
              >
                {segment.count}
              </span>
            ) : null}
            {segment.alerte ? (
              /* Sans largeur : le point se pose dans la marge du segment, le libellé ne se décale pas. */
              <span className="relative -ml-xs w-0 self-stretch">
                <span className="absolute inset-y-0 left-xs flex items-center"><NavDot label="à regarder" /></span>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
