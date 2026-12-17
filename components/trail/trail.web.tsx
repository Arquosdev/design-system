'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';

/** Un cran du fil : ce qu'on lit, et où il mène. */
export interface TrailStep {
  label: string;
  href: string;
}

/** La page précédente, telle que l'application la connaît. */
export interface TrailBack {
  /** Son adresse : un clic du milieu ou Cmd+clic l'ouvre à part. */
  href: string;
  /** Le clic ordinaire : l'application y revient elle-même (et annule le lien). */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

const ContexteDuRetour = React.createContext<TrailBack | null>(null);

/**
 * CE QUE « RETOUR » VEUT DIRE, DIT UNE FOIS POUR TOUTE L'APPLICATION (Louis, 17/12/2026, ticket
 * 1246t8z9ung : « c'est vraiment un truc de page précédente »). Le fil dit par où on est passé ;
 * « Retour » ramène à la page d'avant, et les deux ne coïncident pas toujours : une fiche ouverte
 * depuis un planning a sa liste pour fil, et le planning pour page précédente. L'application pose
 * ce fournisseur autour de ses pages ; TOUS les fils qu'il contient le lisent, ceux de
 * `PageHeader` compris, donc aucune page ne peut être oubliée. `null` : pas de page précédente, et
 * « Retour » mène au dernier cran, la page parente.
 */
export const TrailBackProvider = ContexteDuRetour.Provider;

export interface TrailProps {
  /** Ce qui précède, dans l'ordre de lecture. Chaque cran est un lien. */
  steps: TrailStep[];
  /** Ce qu'on regarde, au bout du fil. Jamais un lien : il mènerait ici. */
  current: string;
  /**
   * Ce que le fil DIT, pour un lecteur d'écran.
   *
   * Deux formulations vivent dans le produit, et elles ne se valent pas : une
   * page dit sa STRUCTURE (« Fil d'Ariane »), une fiche dit le chemin
   * PARCOURU, qui est différent pour deux personnes qui regardent la même
   * fiche. Le dessin est le même, la phrase ne l'est pas.
   */
  label?: string;
  /**
   * Comment un cran se rend. Défaut : une ancre.
   *
   * Une application à routeur passe le sien (`next/link`) pour garder la
   * navigation côté client ; le design system, lui, n'en connaît aucun.
   */
  link?: React.ElementType;
  /**
   * Où mène « Retour », posé devant le fil (Louis, 15/12/2026, ticket 1246t8z9dz9 : des
   * utilisateurs ne trouvaient pas comment revenir à la page précédente). Par défaut, la page
   * précédente que dit `TrailBackProvider`, sinon le DERNIER cran. Une adresse le remplace ;
   * `false` le retire. Sans page précédente, ni cran, ni adresse, pas de retour.
   */
  back?: string | false;
  className?: string;
}

/**
 * Le fil d'Ariane : d'où l'on vient, et ce qu'on regarde au bout.
 *
 * **Un seul dessin dans tout le produit, depuis le 13/11/2026** (Louis : il y
 * en avait deux). Une page à `PageHeader` montrait son parent en BLEU, une
 * fiche le montrait en gris : deux fils pour une seule notion, et le bleu
 * tirait l'oeil vers un lien de retour qu'on ne suit presque jamais. C'est le
 * gris discret qui a été retenu, celui des fiches.
 *
 * Il ne décide rien : ni d'où viennent les crans, ni s'il faut se replier sur
 * la structure quand aucun parcours n'existe. Cela appartient à l'application,
 * qui seule sait ce qu'elle a traversé.
 */
export function Trail({
  steps,
  current,
  label = 'Fil d’Ariane',
  link: Lien = 'a',
  back,
  className,
}: TrailProps) {
  const precedente = React.useContext(ContexteDuRetour);
  const retour = back === false ? undefined : back ?? precedente?.href ?? steps[steps.length - 1]?.href;
  const fil = (
    <nav
      aria-label={label}
      /*
        Une hauteur PLANCHER, pas une hauteur fixe : le fil mesure alors la
        même chose sur une liste et sur une fiche — c'est ce qu'on lit en
        passant de l'une à l'autre — sans rogner le second rang le jour où il
        se replie sur un écran étroit.
      */
      className={cn('flex min-h-5 min-w-0 flex-wrap items-center gap-xs text-caption text-text-muted', !retour && className)}
    >
      {/*
        Le RANG entre dans la clé : une même adresse peut revenir dans un fil
        de parcours (une fiche rouverte après un rechargement), et deux clés
        égales font crier React.
      */}
      {steps.map((e, rang) => (
        <span key={`${rang}-${e.href}`} className="flex items-center gap-xs">
          <Lien href={e.href} className="rounded-control font-medium text-text hover:underline focus-ring">
            {e.label}
          </Lien>
          <Icon role="next" size="sm" className="text-text-subtle" aria-hidden />
        </span>
      ))}
      <span className="truncate font-medium text-text" aria-current="page">{current}</span>
    </nav>
  );
  if (!retour) return fil;
  /*
    « Retour », un trait vertical, puis le fil, sur UNE ligne (Louis, 15/12/2026, ticket
    1246t8z9dz9) : aucune ligne de plus au-dessus du titre. Son chevron est le MÊME dessin que
    celui qui sépare les crans, tourné vers la gauche (`previous` répond à `next`), au même
    échelon et au même gris : « il faut que ce soit le même design ». Le trait est un filet doux,
    de la hauteur du chevron.

    « Retour » vit À CÔTÉ du `nav` et non dedans : le fil reste la liste des crans parcourus
    (un lecteur d'écran l'annonce ainsi, et ce qui compte ses liens n'en trouve pas un de plus).
  */
  return (
    <div className={cn('flex min-h-5 items-center gap-md text-caption', className)} data-trail-back="">
      <Lien href={retour} onClick={back === undefined ? precedente?.onClick : undefined} className="flex shrink-0 items-center gap-xs rounded-control font-medium text-text hover:underline focus-ring">
        <Icon role="previous" size="sm" className="text-text-subtle" aria-hidden />
        Retour
      </Lien>
      <span aria-hidden className="h-4 w-px shrink-0 bg-border-soft" />
      {fil}
    </div>
  );
}
