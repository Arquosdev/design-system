'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';

/*
  UNE SUITE D'ÉTAPES, DANS L'ORDRE, ET CELLE OÙ L'ON EN EST (ticket 1246t8z7nv7, le
  « Parcours » d'une fiche ; Louis, 03/12/2026).

  UN SEUL FORMAT DE LIGNE (Louis, 14/12/2026, ticket 1246t8z95mp : « il y a beaucoup de
  texte et format différent dans cette chronologie […] elle est difficile à lire »). Il a
  choisi, sur maquette, de garder l'information et de la ranger :

  - chaque étape tient sur UNE ligne de 13 px : sa nature, ce qui la nomme en bleu (un lien),
    et son état en MOT gris, à droite ; ni pastille de couleur, ni deuxième taille ;
  - ce qui attend quelqu'un s'écrit SOUS la ligne, sans effacer l'état : en orange quand
    c'est à nous d'agir (`alert`), en gris sinon (« Au tour du client ») ;
  - trois pastilles : pleine grise (faite), anneau bleu (en cours), creuse (à venir) ;
  - l'étape qu'on regarde est une bande bleu pâle, aérée (Louis : « les bordures sont trop
    collées au contenu »), son libellé en gras et sans son nom : l'en-tête de la page le dit ;
  - ce qui vit dans une étape (les devis d'une affaire) suit, au même format, sans pastille.
*/

/**
 * L'état d'une étape.
 *
 * - `done` : faite, une pastille pleine grise ;
 * - `current` : on y attend quelque chose, un anneau bleu ;
 * - `upcoming` : à venir, une pastille creuse, le texte pâle ;
 * - `dropped` : abandonnée en route (une affaire perdue), creuse, le texte pâle ;
 * - `end` : la fin d'une suite arrêtée (« Parcours clos : … »), pleine grise.
 */
export type TimelineState = 'done' | 'current' | 'upcoming' | 'dropped' | 'end';

export interface TimelineStep {
  /** Unique dans la suite. */
  key: string;
  state: TimelineState;
  /** La nature de l'étape : « Devis », « Facture ». */
  label: string;
  /** Ce qui la nomme : « 20551 », « Chantier du harnais ». Un lien si `href` est donné ; sans nom, la nature porte le lien. */
  name?: string;
  href?: string;
  /** L'étape qu'on regarde : la bande bleu pâle, sans son nom ni lien ; `hereLabel` la dit au lecteur d'écran. */
  here?: boolean;
  /** L'état, en un mot, à droite : « En préparation », « Gagnée ». Du texte, pas une pastille. */
  status?: React.ReactNode;
  /** Sous la ligne : ce qui attend quelqu'un (« À attribuer », « Au tour du client »), ou qui l'a faite. */
  detail?: React.ReactNode;
  /** Le détail appelle l'attention : c'est à nous d'agir, ou c'est en retard. */
  alert?: boolean;
  /** Ce qui vit DANS l'étape, au même format, sous elle et sans pastille : les devis d'une affaire. */
  items?: TimelineItem[];
}

/** Une pièce qui vit dans une étape, au même format qu'elle. */
export interface TimelineItem {
  key: string;
  /** « Devis ». */
  label: string;
  /** « 20592 ». Un lien si `href` ; sans nom, la nature porte le lien. */
  name?: string;
  href?: string;
  /** « Accepté », à droite. */
  status?: React.ReactNode;
  /** Abandonnée (un devis refusé) : la ligne pâlit. */
  dropped?: boolean;
  /** Sous la ligne : « Au tour du client ». */
  detail?: React.ReactNode;
  alert?: boolean;
}

export interface TimelineProps {
  steps: TimelineStep[];
  /** Ce que la suite dit à un lecteur d'écran. */
  label?: string;
  /** Ce qu'entend un lecteur d'écran de l'étape qu'on regarde. */
  hereLabel?: string;
  /** Comment un nom se rend en lien. Défaut : une ancre ; une app à routeur passe le sien. */
  link?: React.ElementType;
  /**
   * `vertical` (défaut) : une étape sous l'autre, pour une colonne étroite. `horizontal` : une
   * étape par colonne, côte à côte, pour une zone large (Louis, 14/12/2026 : sur toute la
   * largeur, la frise verticale renvoyait l'état à l'autre bout de l'écran).
   */
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

/** Ce qu'un lecteur d'écran entend de l'état, puisque la pastille ne se lit pas. */
const ETAT_DIT: Record<TimelineState, string> = {
  done: 'fait',
  current: 'en cours',
  upcoming: 'à venir',
  dropped: 'abandonné',
  end: 'fin',
};

/** Trois pastilles : pleine grise (faite ou finie), anneau bleu (en cours), creuse (à venir, abandonnée). */
function Pastille({ state }: { state: TimelineState }) {
  return (
    <span
      aria-hidden
      className={cn(
        'shrink-0 rounded-full',
        (state === 'done' || state === 'end') && 'size-2 bg-text-subtle',
        state === 'current' && 'size-2.5 border-2 border-primary bg-bg',
        (state === 'upcoming' || state === 'dropped') && 'size-2 border border-border bg-bg',
      )}
    />
  );
}

/**
 * Une ligne : la nature et son nom à gauche, l'état à droite, le détail dessous. En colonne
 * (`serre`), l'état suit le nom au lieu d'être poussé au bord.
 */
function Ligne({ label, name, href, here, status, detail, alert, pale, Lien, serre = false }: {
  label: string; name?: string; href?: string; here?: boolean; status?: React.ReactNode;
  detail?: React.ReactNode; alert?: boolean; pale: boolean; Lien: React.ElementType; serre?: boolean;
}) {
  // La fiche qu'on regarde ne se nomme pas (l'en-tête le fait) et ne mène pas à elle-même.
  const nom = here || !name ? null
    : href ? <Lien href={href} className={cn('rounded-control hover:underline focus-ring', pale ? 'text-inherit' : 'text-primary')}>{name}</Lien>
      : <span>{name}</span>;
  // Sans nom, c'est la nature qui mène à la fiche : un lien ne se perd pas faute de nom.
  const nature = !here && !name && href
    ? <Lien href={href} className={cn('rounded-control hover:underline focus-ring', pale ? 'text-inherit' : 'text-primary')}>{label}</Lien>
    : label;
  return (
    <span className="flex min-w-0 flex-col">
      <span className="flex min-w-0 items-baseline gap-sm">
        <span className={cn('min-w-0 truncate', !serre && 'flex-1', pale ? 'text-text-subtle' : 'text-text', here && 'font-semibold')}>
          {nature}{nom ? <> {nom}</> : null}
        </span>
        {status ? <span className={cn('shrink-0', pale ? 'text-text-subtle' : 'text-text-muted')}>{status}</span> : null}
      </span>
      {detail ? <span className={cn(alert ? 'font-medium text-on-warning-bg' : 'text-text-muted')}>{detail}</span> : null}
    </span>
  );
}

/**
 * Une suite d'étapes reliées par un trait, une ligne chacune. Il ne décide de rien : ni
 * quelles étapes existent, ni laquelle est en cours, ni qui a la main, ni le mot de l'état.
 * Cela appartient à l'application.
 */
export function Timeline({
  steps,
  label = 'Parcours',
  hereLabel = 'cette fiche',
  link: Lien = 'a',
  orientation = 'vertical',
  className,
}: TimelineProps) {
  if (orientation === 'horizontal') {
    return (
      // Le retrait de chaque colonne déborde à gauche : le texte de la première part du bord du titre.
      <ol aria-label={label} className={cn('-mx-md flex min-w-0 text-description', className)}>
        {steps.map((e, rang) => {
          const pale = e.state === 'upcoming' || e.state === 'dropped';
          const derniere = rang === steps.length - 1;
          return (
            <li
              key={e.key}
              aria-current={e.state === 'current' ? 'step' : undefined}
              className={cn('flex min-w-0 max-w-72 flex-1 flex-col gap-sm rounded-control px-md py-md', e.here && 'bg-bg-selected')}
            >
              {/* La gouttière court d'un bord à l'autre de la colonne, retrait compris : les traits de
                  deux colonnes voisines se rejoignent, bande ou pas. */}
              <span className="-mx-md flex h-[var(--text-description--line-height)] items-center">
                {/* bordure: frise — le trait relie deux étapes, il ne sépare pas deux contenants. */}
                <span aria-hidden className={cn('w-md shrink-0', rang > 0 && 'border-t border-border')} />
                <Pastille state={e.state} />
                {/* bordure: frise — le même trait, vers l'étape suivante. */}
                <span aria-hidden className={cn('flex-1', !derniere && 'border-t border-border')} />
              </span>
              <span className="flex min-w-0 flex-col gap-xxs">
                <span className="sr-only">{ETAT_DIT[e.state]}{e.here ? `, ${hereLabel}` : ''} : </span>
                <Ligne
                  label={e.label} name={e.name} href={e.href} here={e.here} status={e.status}
                  detail={e.detail} alert={e.alert} pale={pale} Lien={Lien} serre
                />
                {e.items?.length ? (
                  <ul className="flex min-w-0 flex-col gap-xxs">
                    {e.items.map((p) => (
                      <li key={p.key} className="min-w-0">
                        <Ligne
                          label={p.label} name={p.name} href={p.href} status={p.status} detail={p.detail}
                          alert={p.alert} pale={!!p.dropped || pale} Lien={Lien} serre
                        />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <ol aria-label={label} className={cn('flex min-w-0 flex-col text-description', className)}>
      {steps.map((e, rang) => {
        const suivante = steps[rang + 1];
        const pale = e.state === 'upcoming' || e.state === 'dropped';
        return (
          <li
            key={e.key}
            aria-current={e.state === 'current' ? 'step' : undefined}
            className={cn(
              '-mx-md grid grid-cols-[0.75rem_minmax(0,1fr)] gap-x-sm rounded-control px-md',
              e.here && 'my-xs bg-bg-selected py-md',
            )}
          >
            {/* La gouttière : la pastille sur la première ligne, puis le trait vers la suivante. Sur
                la bande, la gouttière traverse le retrait pour que le trait reste continu. */}
            <span className={cn('flex flex-col items-center', e.here && '-my-md')}>
              {e.here ? (
                // bordure: frise — le même trait que plus bas, prolongé dans le retrait de la bande.
                <span aria-hidden className={cn('h-md w-0', rang > 0 && 'border-l border-border')} />
              ) : null}
              <span className="flex h-[var(--text-description--line-height)] shrink-0 items-center">
                <Pastille state={e.state} />
              </span>
              {suivante ? (
                // bordure: frise — le trait relie deux étapes, il ne sépare pas deux contenants ; le doux ne se voyait plus.
                <span aria-hidden className="w-0 flex-1 border-l border-border" />
              ) : null}
            </span>

            <span className={cn('flex min-w-0 flex-col gap-xxs', suivante && !e.here && 'pb-sm')}>
              <span className="sr-only">{ETAT_DIT[e.state]}{e.here ? `, ${hereLabel}` : ''} : </span>
              <Ligne
                label={e.label} name={e.name} href={e.href} here={e.here} status={e.status}
                detail={e.detail} alert={e.alert} pale={pale} Lien={Lien}
              />
              {e.items?.length ? (
                <ul className="flex min-w-0 flex-col gap-xxs">
                  {e.items.map((p) => (
                    <li key={p.key} className="min-w-0">
                      <Ligne
                        label={p.label} name={p.name} href={p.href} status={p.status} detail={p.detail}
                        alert={p.alert} pale={!!p.dropped || pale} Lien={Lien}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
