'use client';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { Command as CommandPrimitive } from 'cmdk';

import { NO_AUTOFILL } from '../_lib/autofill';
import { cn } from '../_lib/cn';
import { AncreDeListe, IN_PLACE_BARE, IN_PLACE_TEXT, useListInPlace } from '../_lib/in-place-context';
import { Icon } from '../icon/icon.web';
import { CommandList, CommandSizeProvider } from '../command/command.web';
import { Popover, PopoverContent } from '../popover/popover.web';
import { SkeletonRows } from '../skeleton/skeleton.web';
import { pickerInputText, pickerPlaceholder } from './search-picker.logic';

export interface SearchPickerProps {
  /** Ce qui est tapé. Le composant ne filtre rien : l'appelant cherche (souvent en base) et rend ses lignes. */
  query: string;
  onQuery: (query: string) => void;
  /** Le libellé de la valeur retenue, montré champ fermé ; vide si rien n'est retenu. */
  valueText?: string;
  /** Une précision grise après la valeur retenue (l'adresse d'un immeuble), champ fermé. */
  valueDetail?: string;
  /** Ce que dit le champ vide : sur quoi l'on cherche (« Numéro, immeuble, adresse ou client »). */
  placeholder: string;
  /** Pour un formulaire qui accroche son libellé au champ (`htmlFor`) ; sinon `ariaLabel`. */
  id?: string;
  ariaLabel?: string;
  /** Ouvert ou fermé, si l'appelant le tient (un choix multiple garde la liste ouverte). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** La recherche est en cours : un squelette remplace les lignes. */
  loading?: boolean;
  /** Ce qui s'affiche quand rien ne répond, quand rien ne peut se créer. */
  empty?: React.ReactNode;
  /**
   * La dernière ligne, toujours visible sous la liste qui défile : « + Nouveau … », qui reprend
   * ce qu'on a tapé (Louis, 15/12 et 19/12/2026 : « toujours le bouton qui permet de créer un
   * nouveau truc »).
   */
  footer?: React.ReactNode;
  /** Entrée quand aucune ligne n'est en surbrillance (rien ne répond) : créer ce qui est tapé. */
  onEnterWithoutRow?: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  /** Les lignes : `CommandItem`, `CommandGroup`. */
  children?: React.ReactNode;
}

/**
 * Choisir un objet dans un référentiel qu'on ne déroule pas : on tape DANS le champ, la liste
 * s'ouvre dessous, à sa largeur, et « + Nouveau … » reste en bas.
 *
 * Le frère de `Combobox`, qui filtre une liste connue ; ici, c'est l'appelant qui cherche. Les
 * deux ont la même tête au pixel, si bien qu'un formulaire ne montre qu'une façon de choisir
 * (Louis, 19/12/2026, ticket 1246t8za6y8 : le client et les équipements d'une affaire ne se
 * choisissaient pas pareil, ni l'équipement d'un devis). Il remplace la gâchette qui ouvrait une
 * seconde case de recherche plus étroite que le champ : deux boîtes pour un geste.
 */
export function SearchPicker({
  query,
  onQuery,
  valueText = '',
  valueDetail,
  placeholder,
  id,
  ariaLabel,
  open: ouvertTenu,
  onOpenChange,
  loading = false,
  empty,
  footer,
  onEnterWithoutRow,
  disabled = false,
  autoFocus = false,
  className,
  children,
}: SearchPickerProps) {
  const [ouvertLibre, setOuvertLibre] = React.useState(false);
  const ouvert = ouvertTenu ?? ouvertLibre;
  const champ = React.useRef<HTMLInputElement>(null);
  // Dans une correction en place, le cadre et les deux boutons sont ceux d'`InPlace`.
  const enPlace = useListInPlace(ouvert && !disabled);
  const ancre = React.useRef<HTMLDivElement>(null);
  const liste = React.useRef<HTMLDivElement>(null);
  const pied = React.useRef<HTMLDivElement>(null);

  /* `cmdk` pose APRÈS les props son propre `id` (celui de son libellé) et `aria-expanded="true"`
     en permanence : le libellé d'un formulaire (`htmlFor`) ne s'accrochait plus au champ, et un
     lecteur d'écran l'annonçait toujours ouvert. Les trois se posent donc sur le nœud, une fois
     monté, comme `autocomplete` pour `Combobox`. */
  React.useLayoutEffect(() => {
    const n = champ.current;
    if (!n) return;
    n.setAttribute('autocomplete', NO_AUTOFILL);
    n.setAttribute('aria-expanded', String(ouvert && !disabled));
    if (id) n.id = id;
    // Son `aria-labelledby` vise un libellé caché et vide, qui l'emporterait sur `aria-label` et `htmlFor`.
    n.removeAttribute('aria-labelledby');
  });

  const changer = (o: boolean) => {
    if (ouvertTenu === undefined) setOuvertLibre(o);
    onOpenChange?.(o);
    if (!o) onQuery('');
  };

  const aDesLignes = React.Children.toArray(children).some(Boolean);

  return (
    <CommandPrimitive
      shouldFilter={false}
      loop
      className="w-full"
      onKeyDown={(e) => {
        if (e.key === 'Escape') { changer(false); return; }
        // Les flèches ouvrent la liste ; Tab mène au pied (« + Nouveau … »), que cmdk ne parcourt pas.
        if (!ouvert && e.key === 'ArrowDown') { changer(true); return; }
        if (ouvert && e.key === 'Tab' && !e.shiftKey) {
          const bouton = pied.current?.querySelector<HTMLElement>('button:not(:disabled)');
          if (bouton) { e.preventDefault(); bouton.focus(); }
          else if (enPlace) flushSync(() => changer(false));
          return;
        }
        if (e.key === 'Enter' && onEnterWithoutRow && !liste.current?.querySelector('[cmdk-item][data-selected="true"]')) {
          e.preventDefault();
          onEnterWithoutRow();
        }
      }}
    >
      <Popover open={ouvert && !disabled} onOpenChange={(o) => { if (!o) changer(false); }}>
        <AncreDeListe frame={enPlace?.frame}>
          <div
            ref={ancre}
            data-search-picker=""
            className={cn(
              'flex h-(--arq-control-sm) w-full items-center gap-sm rounded-control',
              // La tête de `Combobox` et de `Select`, au pixel : choisir a une seule forme.
              'border border-border bg-bg px-md shadow-card',
              'focus-within:ring-2 focus-within:ring-primary',
              disabled && 'pointer-events-none opacity-50',
              enPlace && IN_PLACE_BARE,
              className,
            )}
          >
            <CommandPrimitive.Input
              ref={champ}
              autoFocus={autoFocus}
              disabled={disabled}
              value={pickerInputText(valueText, ouvert, query)}
              onValueChange={(v) => {
                onQuery(v);
                if (!ouvert) changer(true);
              }}
              onMouseDown={() => { if (!ouvert) changer(true); }}
              placeholder={pickerPlaceholder(valueText, ouvert, placeholder)}
              aria-label={ariaLabel}
              className={cn(
                'min-w-0 flex-1 truncate bg-transparent text-caption text-text outline-none',
                'placeholder:font-normal placeholder:text-text-muted',
                enPlace && IN_PLACE_TEXT,
              )}
            />
            {!ouvert && valueText && valueDetail ? (
              <span className="min-w-0 max-w-[50%] shrink truncate text-caption text-text-muted">{valueDetail}</span>
            ) : null}
            <Icon
              role="expand"
              size="sm"
              className={cn('shrink-0 text-text-subtle transition-transform', ouvert && 'rotate-180')}
            />
          </div>
        </AncreDeListe>

        <PopoverContent
          className="flex w-[var(--radix-popover-trigger-width)] min-w-80 flex-col overflow-hidden p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          // Le clic qui ouvre le champ tombe « hors » de la liste : il ne doit pas la refermer.
          onInteractOutside={(e) => {
            if (ancre.current?.contains(e.target as Node)) e.preventDefault();
          }}
          collisionPadding={8}
        >
          <CommandSizeProvider size="sm">
            {loading || aDesLignes || empty ? (
              // valeur-en-dur-ok: onze entrées entières et le rembourrage
              <CommandList ref={liste} className="max-h-[calc(11*var(--arq-control-sm)+var(--spacing-sm))] min-h-0 flex-1">
                {loading ? (
                  <div className="px-sm py-xs"><SkeletonRows label="Recherche" /></div>
                ) : aDesLignes ? children : (
                  <p className="px-sm py-xs text-caption text-text-muted">{empty}</p>
                )}
              </CommandList>
            ) : null}
            {footer ? <div ref={pied} onKeyDown={(e) => { if (e.key === 'Escape') { changer(false); champ.current?.focus(); } }} className={cn((loading || aDesLignes || empty) && 'border-t border-border-soft')}>{footer}</div> : null}
          </CommandSizeProvider>
          {enPlace?.actions}
        </PopoverContent>
      </Popover>
    </CommandPrimitive>
  );
}
