'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { Checkbox } from '../checkbox/checkbox.web';
import { Icon } from '../icon/icon.web';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.web';
import {
  filterOptions,
  toggleValue,
  triggerText,
  MULTI_FILTER_SEARCH_THRESHOLD,
  type MultiFilterOption,
} from './multi-filter.logic.ts';

export type { MultiFilterOption };

export interface MultiFilterProps {
  /** Le nom du filtre, lu sur la gâchette quand rien n'est coché : « Statut ». */
  label: string;
  options: readonly MultiFilterOption[];
  /** Les valeurs cochées. Vide : le filtre ne restreint rien. */
  values: readonly string[];
  onValuesChange: (values: string[]) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Un filtre de liste à choix MULTIPLES : une gâchette au format d'un `Select`
 * posé parmi les boutons (`size="sm"`), et dessous une case par choix.
 *
 * Rien de coché, c'est tout montrer : pas de « Tous » à cocher. La gâchette dit
 * ce qui est retenu (voir `triggerText`) et se teinte dès qu'un choix l'est,
 * pour qu'on voie d'un coup d'œil quels filtres travaillent. Au-delà de douze
 * choix, un champ de recherche resserre la liste, comme dans `Combobox`.
 *
 * La liste reste OUVERTE quand on coche : on en coche souvent plusieurs, et la
 * refermer à chaque clic obligerait à la rouvrir autant de fois.
 */
export function MultiFilter({
  label,
  options,
  values,
  onValuesChange,
  disabled = false,
  className,
}: MultiFilterProps) {
  const [ouvert, setOuvert] = React.useState(false);
  const [frappe, setFrappe] = React.useState('');
  const avecRecherche = options.length > MULTI_FILTER_SEARCH_THRESHOLD;
  const visibles = avecRecherche ? filterOptions(options, frappe) : options;
  const actif = values.length > 0;
  const texte = triggerText(label, options, values);

  return (
    <Popover
      open={ouvert && !disabled}
      onOpenChange={(o) => {
        setOuvert(o);
        if (!o) setFrappe('');
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        aria-label={texte}
        className={cn(
          // Le dessin de `SelectTrigger size="sm"`, au pixel : un filtre posé parmi les boutons.
          'flex h-(--arq-control-sm) w-fit max-w-full items-center gap-xs whitespace-nowrap rounded-control bg-bg relief-outline',
          'px-[calc(var(--spacing-sm)+var(--spacing-xxs))] text-caption font-medium text-text shadow-control',
          'outline-none transition-colors hover:shadow-control-hover focus-ring',
          'disabled:pointer-events-none disabled:opacity-50',
          '[&[data-state=open]>svg]:rotate-180',
          // Un filtre qui restreint se voit : la teinte de l'information, comme une ligne choisie.
          actif && 'bg-info-bg text-text-on-info-bg hover:bg-info-bg',
          className,
        )}
      >
        <span className="min-w-0 truncate">{texte}</span>
        <Icon role="expand" size="sm" className="shrink-0 text-text-subtle transition-transform" />
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={8} className="w-64 p-0">
        {avecRecherche ? (
          <div className="border-b border-border-soft p-xs">
            <input
              autoFocus
              autoComplete="off"
              value={frappe}
              onChange={(e) => setFrappe(e.target.value)}
              placeholder="Rechercher"
              aria-label={`Rechercher dans ${label}`}
              className="h-(--arq-control-sm) w-full rounded-control bg-transparent px-sm text-caption text-text outline-none placeholder:text-text-muted"
            />
          </div>
        ) : null}
        {/* 11 entrées de 28 px entières, comme `Combobox` : une entrée coupée se lit comme un défaut. */}
        {/* valeur-en-dur-ok: onze entrées entières et le rembourrage */}
        <ul role="group" aria-label={label} className="max-h-[calc(11*var(--arq-control-sm)+var(--spacing-sm))] overflow-y-auto p-xs">
          {visibles.length === 0 ? (
            <li className="px-sm py-xs text-caption text-text-muted">Aucun choix ne correspond.</li>
          ) : (
            visibles.map((o) => {
              const coche = values.includes(o.value);
              return (
                <li key={o.value}>
                  <label className="flex h-(--arq-control-sm) cursor-pointer items-center gap-sm rounded-control px-sm text-description text-text hover:bg-bg-muted">
                    <Checkbox
                      checked={coche}
                      onCheckedChange={() => onValuesChange(toggleValue(options, values, o.value))}
                    />
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {o.count !== undefined ? (
                      <span className="shrink-0 text-caption tabular-nums text-text-muted">{o.count}</span>
                    ) : null}
                  </label>
                </li>
              );
            })
          )}
        </ul>
        {actif ? (
          <div className="border-t border-border-soft p-xs">
            <button
              type="button"
              onClick={() => onValuesChange([])}
              className="flex h-(--arq-control-sm) w-full items-center rounded-control px-sm text-left text-description text-text-muted outline-none hover:bg-bg-muted hover:text-text focus-ring"
            >
              Effacer
            </button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
