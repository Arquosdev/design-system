'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { searchKeyAction } from './search-field.logic';

/**
 * Le cadre du bouton « Rechercher » du menu principal, et de tout champ qui filtre une colonne
 * ou une rubrique (Louis, 14/12/2026, ticket 1246t8z9apu : « La barre de recherche dans les
 * réglages est différente de la barre de recherche dans la barre de navigation principale »).
 *
 * Exporté pour que le bouton du menu principal le PRENNE au lieu de le recopier : les deux ne
 * peuvent plus diverger. **34 px** est la hauteur du bouton du menu et de la cloche voisine
 * dans la barre latérale, mesurée au rendu le 14/12/2026 ; elle n'est pas dans l'échelle des
 * contrôles (28 / 32 / 40), et c'est voulu : le champ s'aligne sur la barre latérale, pas sur
 * un bouton. Cadre pâle (`border-border-soft`), qui se marque au survol.
 */
export const searchFrameClass =
  'flex h-[34px] min-w-0 items-center gap-sm rounded-control border border-border-soft bg-bg px-sm text-small ' +
  'transition-colors hover:border-border';

export interface SearchFieldProps
  extends Omit<React.ComponentProps<'input'>, 'type' | 'value' | 'onChange' | 'size'> {
  value: string;
  onChange: (value: string) => void;
  /** Le nom du champ pour un lecteur d'écran. Défaut : le texte d'attente. */
  label?: string;
  /** Entrée : ouvrir le premier résultat. Sans elle, Entrée ne fait rien de plus. */
  onEnter?: () => void;
  /** Flèche bas : poser le focus sur le premier résultat. */
  onArrowDown?: () => void;
  /** Classes du cadre (largeur, marge), pas du champ. */
  className?: string;
}

/**
 * Le champ de recherche en ligne : il filtre ce qui est dessous ou à côté de lui (une colonne
 * de gauche, une rubrique, la liste d'un panneau). Loupe, cadre pâle, même hauteur et même
 * police que le bouton « Rechercher » du menu principal ; une croix l'efface, Échap aussi.
 *
 * Toujours ouvert, sans raccourci de page : ce n'est pas la recherche d'une liste
 * (`ToolbarSearch`, repliée en loupe, « / »), ni une palette (`CommandInput`).
 */
export function SearchField({
  value, onChange, label, placeholder = 'Rechercher', onEnter, onArrowDown, onKeyDown, className, ref, ...props
}: SearchFieldProps) {
  const interne = React.useRef<HTMLInputElement | null>(null);
  const attacher = (el: HTMLInputElement | null) => {
    interne.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <label data-slot="search-field" className={cn(searchFrameClass, 'w-full focus-within:border-primary focus-ring-within', className)}>
      <Icon role="search" className="size-4 shrink-0 text-text-muted" aria-hidden />
      <input
        {...props}
        ref={attacher}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          const geste = searchKeyAction(e.key, value, { open: !!onEnter, down: !!onArrowDown });
          if (!geste) return;
          e.preventDefault();
          // Échap efface sans fermer le panneau qui porte le champ.
          if (geste === 'clear') { e.stopPropagation(); onChange(''); }
          else if (geste === 'open') onEnter?.();
          else onArrowDown?.();
        }}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        autoComplete="off"
        spellCheck={false}
        className="h-full min-w-0 flex-1 bg-transparent text-small text-text outline-none placeholder:text-text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Effacer la recherche"
          title="Effacer la recherche"
          // Le focus reste dans le champ : on efface pour retaper.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { onChange(''); interne.current?.focus(); }}
          className="grid size-5 shrink-0 place-items-center rounded-control text-text-muted hover:bg-bg-hover hover:text-text focus-ring"
        >
          <Icon role="close" className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </label>
  );
}
