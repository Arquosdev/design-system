'use client';

import * as React from 'react';

import { Button } from '../button/button.web';
import { Icon } from '../icon/icon.web';
import { MENU_CONTENT, MenuItem, MenuSeparator } from '../menu/menu.web';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.web';
import { useToast } from '../toast/toast.web';

/**
 * UN GESTE SUR UNE LIGNE DE TABLEAU (Louis, 18/12/2026, ticket 1246t8za4dt : « on a deux design
 * de boutons dans les tableaux […] il faudrait que tous les boutons soient dans une colonne
 * action »). Une donnée, pas un dessin : c'est `RowActions` qui décide du bouton ou du menu.
 */
export interface RowAction {
  /** Stable : la clé de l'entrée, et `data-geste` dans le DOM pour qu'un test la trouve. */
  id: string;
  /** Le verbe, tel qu'on le lit : « Modifier », « Retirer de la campagne ». */
  label: string;
  /** Ce que fait le geste. Sans lui ni `href`, l'entrée est désactivée (une écriture en vol). */
  onSelect?: () => void;
  /** Un lien (un téléchargement, une page) plutôt qu'un geste. */
  href?: string;
  /** Ouvre le lien dans un nouvel onglet (un document). */
  newTab?: boolean;
  /** Le geste est impossible maintenant, et voici pourquoi : grisé, la raison au survol et au clic. */
  reason?: string;
  /** Désactivé sans raison à dire (une écriture en cours). */
  disabled?: boolean;
  /** Un geste qui détruit : en rouge, en bas du menu, après un filet. */
  destructive?: boolean;
}

export interface RowActionsProps {
  actions: readonly RowAction[];
  /** Ce sur quoi les gestes portent, pour le lecteur d'écran : « la rubrique Contrats ». */
  name: string;
}

/** Les gestes sûrs d'abord, ceux qui détruisent en bas. */
const enOrdre = (l: readonly RowAction[]) => [...l.filter((a) => !a.destructive), ...l.filter((a) => a.destructive)];

/**
 * Les gestes d'une ligne, dans la colonne « Actions » : UN geste est un bouton en contour à son
 * libellé, PLUSIEURS un menu « ⋮ » en texte seul. Jamais un lien bleu (le bleu ouvre un objet),
 * jamais un bouton nu : un seul dessin dans tout le produit.
 *
 * Le clic ne remonte pas à la ligne, qui ne s'ouvre donc pas ; la commande déborde de 4 px sur le
 * retrait de la cellule pour que la ligne garde la hauteur d'une ligne sans geste.
 */
export function RowActions({ actions, name }: RowActionsProps) {
  const [ouvert, setOuvert] = React.useState(false);
  const { announce } = useToast();
  if (actions.length === 0) return null;
  const arret = (e: React.SyntheticEvent) => e.stopPropagation();

  if (actions.length === 1) {
    const a = actions[0];
    return (
      <span data-slot="row-actions" className="-my-xs inline-flex items-center" onClick={arret} onKeyDown={arret}>
        {a.href && !a.reason && !a.disabled ? (
          <Button asChild variant="outline" size="sm" data-geste={a.id}>
            <a href={a.href} aria-label={`${a.label} : ${name}`} {...(a.newTab ? { target: '_blank', rel: 'noreferrer' } : {})}>{a.label}</a>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            data-geste={a.id}
            aria-label={`${a.label} : ${name}`}
            disabled={a.disabled || (!a.reason && !a.href && a.onSelect === undefined)}
            inactive={Boolean(a.reason)}
            inactiveReason={a.reason}
            onClick={() => a.onSelect?.()}
          >
            {a.label}
          </Button>
        )}
      </span>
    );
  }

  const ordre = enOrdre(actions);
  return (
    <span data-slot="row-actions" className="-my-xs inline-flex items-center" onClick={arret} onKeyDown={arret}>
      <Popover open={ouvert} onOpenChange={setOuvert}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions sur ${name}`} data-geste="menu">
            <Icon role="moreActions" size="sm" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className={MENU_CONTENT}>
          {ordre.map((a, i) => (
            <React.Fragment key={a.id}>
              {a.destructive && i > 0 && !ordre[i - 1].destructive ? <MenuSeparator /> : null}
              <MenuItem
                data-geste={a.id}
                destructive={a.destructive}
                href={a.reason || a.disabled ? undefined : a.href}
                {...(a.href && a.newTab && !a.reason ? { target: '_blank', rel: 'noreferrer' } : {})}
                disabled={a.disabled || (!a.reason && !a.href && a.onSelect === undefined)}
                aria-disabled={a.reason ? true : undefined}
                title={a.reason}
                className={a.reason ? 'text-text-muted' : undefined}
                onClick={() => {
                  setOuvert(false);
                  if (a.reason) { announce(a.reason, { tone: 'error' }); return; }
                  if (!a.href) a.onSelect?.();
                }}
              >
                {a.label}
              </MenuItem>
            </React.Fragment>
          ))}
        </PopoverContent>
      </Popover>
    </span>
  );
}
