'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import { searchKeyAction } from './search-field.logic';

/**
 * Où le champ est posé : sur la page (une rubrique, un panneau) ou dans une barre de navigation
 * (la colonne des Paramètres, la barre latérale). La navigation passe en marine (Louis,
 * 14/12/2026, ticket 1246t8z9arb) : un champ qui y vit prend ses couleurs des jetons `nav*`, et
 * suit la barre quand elle change de fond, sans qu'on y revienne.
 */
export type SearchFieldTone = 'page' | 'nav';

const CADRE = 'flex min-w-0 items-center gap-sm rounded-control border px-sm transition-colors';

/*
  La taille suit le fond (Louis, 30/12/2026, ticket 1246t8zbvyh : « elle est grosse par rapport au reste de l'appli »).
  Dans une navigation, 34 px : la hauteur du bouton « Rechercher » et de la cloche voisine. Sur la page, 28 px, celle
  des boutons et de la recherche d'une liste (`ToolbarSearch`), et le corps des lignes que le champ filtre.
*/
const TAILLE: Record<SearchFieldTone, { cadre: string; encre: string; loupe: string }> = {
  page: { cadre: 'h-(--arq-control-sm) text-description', encre: 'text-description', loupe: 'size-3.5' },
  nav: { cadre: 'h-[calc(var(--arq-control-md)+var(--spacing-xxs))] text-small', encre: 'text-small', loupe: 'size-4' },
};

/*
  Les couleurs, par fond. Sur la navigation claire d'aujourd'hui, les deux teintes rendent la
  même chose (mesuré le 14/12/2026) : `navFieldBorder` vaut le filet doux, `navFieldBg` le blanc,
  `textOnNavMuted` le gris discret. Seuls les jetons `nav*` changent avec le fond de la barre.
*/
const TEINTE: Record<SearchFieldTone, { cadre: string; encre: string; croix: string }> = {
  page: {
    cadre: 'border-border-soft bg-bg text-text-muted hover:border-border',
    encre: 'text-text placeholder:text-text-muted',
    croix: 'hover:bg-bg-hover hover:text-text',
  },
  nav: {
    cadre: 'border-nav-field-border bg-nav-field-bg text-text-on-nav-muted hover:border-nav-border',
    encre: 'text-text-on-nav placeholder:text-text-on-nav-muted',
    croix: 'hover:bg-nav-bg-hover hover:text-text-on-nav',
  },
};

/**
 * Le cadre du bouton « Rechercher » du menu principal (`'nav'`), et de tout champ qui filtre une
 * colonne ou une rubrique (Louis, 14/12/2026, ticket 1246t8z9apu : « La barre de recherche dans les
 * réglages est différente de la barre de recherche dans la barre de navigation principale »).
 * Il porte la couleur discrète de son fond : une loupe dedans la prend sans la redire.
 *
 * Exporté pour que le bouton du menu principal le PRENNE au lieu de le recopier : les deux ne
 * peuvent plus diverger. Dans une navigation, **34 px** est la hauteur du bouton du menu et de la
 * cloche voisine, mesurée au rendu le 14/12/2026 ; elle n'est pas dans l'échelle des contrôles
 * (28 / 32 / 40), et c'est voulu. Sur la page, **28 px**, comme un bouton. Cadre pâle, qui se
 * marque au survol.
 */
export function searchFrameClass(tone: SearchFieldTone = 'page'): string {
  return `${CADRE} ${TAILLE[tone].cadre} ${TEINTE[tone].cadre}`;
}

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
  /** Le fond où il est posé : la page (défaut) ou une barre de navigation (jetons `nav*`). */
  tone?: SearchFieldTone;
  /** Classes du cadre (largeur, marge), pas du champ. */
  className?: string;
}

/**
 * Le champ de recherche en ligne : il filtre ce qui est dessous ou à côté de lui (une colonne
 * de gauche, une rubrique, la liste d'un panneau). Loupe, cadre pâle, à la hauteur d'un bouton sur
 * la page et du bouton « Rechercher » dans une navigation ; une croix l'efface, Échap aussi.
 *
 * Toujours ouvert, sans raccourci de page : ce n'est pas la recherche d'une liste
 * (`ToolbarSearch`, repliée en loupe, « / »), ni une palette (`CommandInput`).
 */
export function SearchField({
  value, onChange, label, placeholder = 'Rechercher', onEnter, onArrowDown, onKeyDown, tone = 'page', className, ref, ...props
}: SearchFieldProps) {
  const interne = React.useRef<HTMLInputElement | null>(null);
  /*
    Échap sur un champ rempli EFFACE, et rien d'autre. Un panneau (`Sheet`), une boîte de dialogue
    ou un menu écoutent Échap sur le document, à la capture, donc AVANT le champ : ils se
    fermaient en gardant le texte. Le champ l'intercepte un cran plus haut, sur la fenêtre, et
    arrête sa course. Vide, il la laisse passer : Échap ferme alors ce qui le porte.
  */
  const valeur = React.useRef(value);
  const effacer = React.useRef(onChange);
  React.useLayoutEffect(() => { valeur.current = value; effacer.current = onChange; });
  React.useEffect(() => {
    const surEchap = (e: KeyboardEvent) => {
      if (e.target !== interne.current || searchKeyAction(e.key, valeur.current, { open: false, down: false }) !== 'clear') return;
      e.preventDefault();
      e.stopPropagation();
      effacer.current('');
    };
    window.addEventListener('keydown', surEchap, true);
    return () => window.removeEventListener('keydown', surEchap, true);
  }, []);
  const attacher = (el: HTMLInputElement | null) => {
    interne.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <label data-slot="search-field" className={cn(searchFrameClass(tone), 'w-full focus-within:border-primary focus-ring-within', className)}>
      <Icon role="search" className={cn('shrink-0', TAILLE[tone].loupe)} aria-hidden />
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
          // Échap est pris plus haut, à la capture (voir surEchap).
          if (!geste || geste === 'clear') return;
          e.preventDefault();
          if (geste === 'open') onEnter?.();
          else onArrowDown?.();
        }}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        autoComplete="off"
        spellCheck={false}
        className={cn('h-full min-w-0 flex-1 bg-transparent outline-none [&::-webkit-search-cancel-button]:hidden', TAILLE[tone].encre, TEINTE[tone].encre)}
      />
      {value ? (
        <button
          type="button"
          aria-label="Effacer la recherche"
          title="Effacer la recherche"
          // Le focus reste dans le champ : on efface pour retaper.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => { onChange(''); interne.current?.focus(); }}
          className={cn('grid size-5 shrink-0 place-items-center rounded-control focus-ring', TEINTE[tone].croix)}
        >
          <Icon role="close" className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </label>
  );
}
