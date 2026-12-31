'use client';

import * as React from 'react';

import { Button } from '../button/button.web';
import { Icon } from '../icon/icon.web';
import type { DrawnIconProps } from '../icon/drawn-icon.web';
import { CreationButton } from '../creation/creation.web';
import { cn } from '../_lib/cn';
import { FAILURES, failureKind, RETRY } from './empty-state.logic';
import type { IconRole } from '../../src/icons';

export interface EmptyStateProps {
  /**
   * Le rôle de l'icône, voir le vocabulaire dans `src/icons.ts`. Ou un `DrawnIcon size="sm"`, pour
   * l'objet dont l'utilisateur a choisi l'icône (une liste de l'organisation) ; rien d'autre.
   */
  icon: IconRole | React.ReactElement<DrawnIconProps>;
  title: string;
  /**
   * Ce qui apparaîtra ici, ou comment en ajouter : une ligne courte sous le titre.
   * OBLIGATOIRE depuis le 14/11/2026 (Louis : « un petit texte sur chaque état vide,
   * comme Note ») : un titre seul (« Aucune modification ») ne dit ni pourquoi ni quoi
   * attendre. Le type le tient, aucun état vide ne peut l'oublier.
   */
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Pourquoi cette personne ne peut pas faire le geste (un droit) : le bouton est grisé, et le clic la dit. */
  actionReason?: string;
  /**
   * PLUSIEURS GESTES qui remplissent la zone, à la place de `actionLabel` : « Nouvel immeuble » et
   * « Rattacher un immeuble » sur l'onglet vide d'une fiche client (Louis, 20/12/2026, ticket
   * 1246t8zawyh). Des `Button variant="outline" size="sm"`, posés côte à côte sous le conseil.
   */
  actions?: React.ReactNode;
  /**
   * `page` (défaut) : une liste ou un écran entier qui n'a rien. `section` :
   * une rubrique ou un bloc d'une fiche, plus serré, aligné à gauche — le même
   * état vide partout au lieu d'une ligne grise ici et d'une illustration là
   * (audit design du 11/10/2026, A1-13).
   */
  density?: 'page' | 'section';
  className?: string;
}

/**
 * Ce qu'on montre quand il n'y a rien à montrer.
 *
 * Un écran vide laisse croire à une panne. Un état vide dit **pourquoi** c'est
 * vide, et si possible quoi faire — c'est ce qui le sépare d'un blanc.
 */
export function EmptyState({
  icon,
  title,
  hint,
  actionLabel,
  onAction,
  actionReason,
  actions,
  density = 'page',
  className,
}: EmptyStateProps) {
  /*
    L'ÉTAT VIDE UNIQUE (Louis, 12/11/2026, d'après Supabase, Linear et Vercel) :
    centré, une marge verticale généreuse, l'icône de l'objet dans un petit carré
    blanc contouré de l'ombre des boutons, un titre court à 14 px, une ligne qui
    dit ce qui apparaîtra ici (13 px, gris), et le geste qui remplit la rubrique
    en bouton secondaire, jamais en bleu vif. Sans cadre : dans une rubrique en
    cartes, c'est la carte qui l'entoure. `density` ne règle plus que la marge.
  */
  return (
    <div data-slot="empty-state" className={cn('flex flex-col items-center justify-center px-base text-center', density === 'page' ? 'py-5xl' : 'py-4xl', className)}>
      <span aria-hidden className="mb-md grid size-9 place-items-center rounded-md bg-bg text-text-muted shadow-control">
        {typeof icon === 'string' ? <Icon role={icon} size="sm" /> : icon}
      </span>
      <p className="text-small-bold text-text">{title}</p>
      {hint ? <p className="mt-xxs max-w-[44ch] text-pretty text-description text-text-muted">{hint}</p> : null}
      {/* Son geste à lui s'il en a un ; sinon le bouton de création de l'en-tête, doublé ici
          (Louis, 12/11/2026 : « je rajouterai toujours un bouton d'action »). */}
      {actions ? (
        <div data-slot="empty-state-actions" className="mt-base flex flex-wrap items-center justify-center gap-sm">{actions}</div>
      ) : actionLabel && onAction ? (
        <Button variant="outline" size="sm" className="mt-base" inactive={Boolean(actionReason)} inactiveReason={actionReason} onClick={onAction}>{actionLabel}</Button>
      ) : <CreationButton />}
    </div>
  );
}

/**
 * L'état vide d'un chargement raté, qui lit l'erreur pour choisir ses mots.
 *
 * Hors ligne, réessayer tout de suite ne sert à rien : le message le dit et
 * envoie vérifier la connexion, plutôt que de faire appuyer en boucle.
 */
export function EmptyStateError({
  error,
  onRetry,
  onReessayer,
  className,
}: {
  error: unknown;
  /** Relance le chargement : pose le bouton « Réessayer ». Le même nom que sur le mobile. */
  onRetry?: () => void;
  /** @deprecated Ancien nom de `onRetry`, accepté le temps que les apps suivent. */
  onReessayer?: () => void;
  className?: string;
}) {
  const relancer = onRetry ?? onReessayer;
  const { icon, title, hint } = FAILURES[failureKind(error)];
  return (
    <EmptyState
      icon={icon}
      title={title}
      hint={hint}
      actionLabel={relancer ? RETRY : undefined}
      onAction={relancer}
      className={className}
    />
  );
}
