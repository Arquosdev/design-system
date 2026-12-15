'use client';

import * as React from 'react';

import { cn } from './cn';

/*
  LA MARQUE QUI GLISSE (Louis, 15/12/2026, ticket 1246t8z9byf : « d'avoir l'impression que la page
  que tu sélectionnes, elle bouge de droite à gauche »).

  Un sélecteur à choix exclusif (`SegmentedTabs`, les onglets de `RecordRail` et de `SubTabs`) ne
  dessine plus sa marque SUR le choix courant : il la pose une seule fois, en absolu dans la rangée,
  à la place et à la largeur du choix courant. Quand le choix change, elle glisse de l'ancien au
  nouveau au rythme de la barre du bas de myArquos (`glide`, 280 ms, sortie cubique).

  - La première mesure la pose sans mouvement : rien ne glisse depuis la gauche à l'ouverture.
  - Un changement de TAILLE (police chargée, fenêtre élargie, colonne d'informations repliée)
    la replace sans mouvement non plus : seul un changement de CHOIX glisse.
  - `prefers-reduced-motion` coupe le mouvement : la classe `motion-reduce:transition-none` du
    dessin s'en charge, la mesure reste la même.
  - Aucun choix courant (rien de sélectionné, ou le courant n'est pas dans la rangée) : la marque
    se cache.

  La rangée doit être le parent positionné de la marque (`relative`), et la marque y être posée
  en `absolute` : elle défile alors avec la rangée quand celle-ci déborde.
*/

export interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Faux à la première mesure et après un changement de taille : la marque se pose sans glisser. */
  anime: boolean;
}

export interface OptionsDeGlissement {
  /**
   * L'ensemble des choix (leurs identifiants mis bout à bout, la rubrique mère d'une seconde
   * rangée). Quand il change, la marque se replace SANS glisser : on ne glisse pas d'une rangée
   * d'onglets à une autre.
   */
  groupe?: string;
  /** L'élément courant ; par défaut `[aria-selected="true"]`, sinon `[aria-current="page"]`. */
  trouver?: (rangee: HTMLElement) => HTMLElement | null | undefined;
}

/**
 * La place du choix courant dans `rangee`, mesurée après chaque changement de `cle` (le choix).
 * L'élément courant doit être un descendant de la rangée.
 */
export function useGlissement(
  rangee: React.RefObject<HTMLElement | null>,
  cle: unknown,
  { groupe, trouver }: OptionsDeGlissement = {},
): Place | null {
  const [place, setPlace] = React.useState<Place | null>(null);
  const trouverRef = React.useRef(trouver);
  trouverRef.current = trouver;
  const derniereCle = React.useRef<unknown>(undefined);
  const dernierGroupe = React.useRef<string | undefined>(groupe);

  const mesurer = React.useCallback((anime: boolean) => {
    const r = rangee.current;
    if (!r) return;
    const t = trouverRef.current?.(r)
      ?? r.querySelector<HTMLElement>('[aria-selected="true"]')
      ?? r.querySelector<HTMLElement>('[aria-current="page"]');
    if (!t || !r.contains(t)) {
      setPlace(null);
      return;
    }
    // Relatif au bord de la rangée ET à son défilement : la marque vit dans le contenu qui défile.
    const a = r.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    const suivante = {
      x: Math.round((b.left - a.left + r.scrollLeft - r.clientLeft) * 100) / 100,
      y: Math.round((b.top - a.top + r.scrollTop - r.clientTop) * 100) / 100,
      width: Math.round(b.width * 100) / 100,
      height: Math.round(b.height * 100) / 100,
    };
    setPlace((p) => {
      if (p && p.x === suivante.x && p.y === suivante.y && p.width === suivante.width && p.height === suivante.height) return p;
      // La première pose ne glisse jamais.
      return { ...suivante, anime: anime && p !== null };
    });
  }, [rangee]);

  // Un nouveau choix : la marque glisse. Un nouveau groupe de choix : elle se replace.
  React.useLayoutEffect(() => {
    const change = derniereCle.current !== undefined && !Object.is(derniereCle.current, cle);
    const memeGroupe = dernierGroupe.current === groupe;
    derniereCle.current = cle;
    dernierGroupe.current = groupe;
    mesurer(change && memeGroupe);
  }, [cle, groupe, mesurer]);

  // Une nouvelle taille : la marque suit sans glisser.
  React.useEffect(() => {
    const r = rangee.current;
    if (!r || typeof ResizeObserver === 'undefined') return;
    const suivre = () => mesurer(false);
    const taille = new ResizeObserver(suivre);
    taille.observe(r);
    for (const enfant of Array.from(r.children)) taille.observe(enfant);
    // Les polices chargées après coup élargissent les libellés.
    document.fonts?.ready.then(suivre).catch(() => {});
    return () => taille.disconnect();
  }, [rangee, mesurer, groupe]);

  return place;
}

/**
 * Le style et les classes de la marque, à compléter de son dessin : posée en haut à gauche de la
 * rangée, à la place du choix courant ; la transition n'est posée que pour glisser, et
 * `motion-reduce:transition-none` la retire quand l'appareil demande moins d'animations.
 */
export function marqueGlissante(place: Place | null, axes: 'x' | 'xy' = 'x'): { style: React.CSSProperties; className: string } {
  /* La durée n'est posée QU'AVEC la propriété à faire glisser : `transition-property` vaut `all`
     par défaut, et une durée seule faisait glisser la première pose depuis le coin. */
  const base = 'pointer-events-none absolute left-0 top-0';
  if (!place) return { style: { opacity: 0 }, className: base };
  return {
    style: {
      transform: `translate(${place.x}px, ${axes === 'xy' ? place.y : 0}px)`,
      width: place.width,
      ...(axes === 'xy' ? { height: place.height } : {}),
    },
    className: cn(
      base,
      place.anime && 'duration-(--arq-duration-glissement) ease-glissement',
      place.anime && (axes === 'xy' ? 'transition-[transform,width,height]' : 'transition-[transform,width]'),
      'motion-reduce:transition-none',
    ),
  };
}
