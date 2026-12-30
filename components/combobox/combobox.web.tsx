'use client';

import {
  realChoices,
  displayedText,
  displayedPlaceholder,
  matchScore,
  SEARCH_THRESHOLD,
  type ComboboxOption,
} from './combobox.logic.ts';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { Command as CommandPrimitive } from 'cmdk';

import { NO_AUTOFILL } from '../_lib/autofill';
import { cn } from '../_lib/cn';
import { AncreDeListe, IN_PLACE_BARE, IN_PLACE_TEXT, useListInPlace } from '../_lib/in-place-context';
import { Icon } from '../icon/icon.web';
import {
  CommandEmpty,
  CommandItem,
  CommandList,
  CommandSizeProvider,
} from '../command/command.web';
import { Popover, PopoverContent } from '../popover/popover.web';

export type { ComboboxOption };
export { SEARCH_THRESHOLD };

export interface ComboboxProps {
  options: readonly ComboboxOption[];
  /** La valeur retenue. Une valeur hors catalogue s'affiche telle quelle. */
  value: string;
  onValue: (value: string) => void;
  /** Ce que le champ dit quand rien n'est retenu. */
  placeholder?: string;
  /** Nomme le champ quand aucun libellé visible ne le fait. */
  ariaLabel?: string;
  /** L'identifiant du champ, pour qu'un `<Label htmlFor>` s'y accroche. */
  id?: string;
  disabled?: boolean;
  /** Le champ prend le focus dès qu'il paraît — il remplace une valeur. */
  autoFocus?: boolean;
  className?: string;
}

/**
 * Un champ où l'on tape, et la liste qui se resserre dessous.
 *
 * **Un seul champ.** La première version en avait deux : une gâchette qu'on
 * ouvrait, puis une barre de recherche qui apparaissait dedans. Deux gestes et
 * deux boîtes pour choisir un mot — et la barre de recherche, empruntée à la
 * palette ⌘K, était deux fois plus haute que le champ qui l'avait ouverte.
 * C'est la forme que shadcn a fini par retenir aussi : `ComboboxInput` EST le
 * champ.
 *
 * **C'est le menu des listes longues.** `Select` s'arrête à `SEARCH_THRESHOLD`
 * choix (12) ; au-delà, faire défiler n'est plus choisir. Le modèle de machine en
 * compte trois cent soixante-seize : sans frappe, la bonne valeur est
 * introuvable autrement qu'en la sachant déjà.
 *
 * L'entrée se fait sur la primitive `cmdk` plutôt que sur notre `CommandInput`,
 * qui habille la palette plein écran et porte sa hauteur.
 */
export function Combobox({
  options,
  value,
  onValue,
  placeholder = 'Rechercher',
  ariaLabel,
  id,
  disabled = false,
  autoFocus = false,
  className,
}: ComboboxProps) {
  // Un champ qui prend le focus en paraissant remplace une valeur : sa liste s'ouvre avec lui.
  const [ouvert, setOuvert] = React.useState(autoFocus && !disabled);
  const [frappe, setFrappe] = React.useState('');
  const champ = React.useRef<HTMLInputElement>(null);
  const ancre = React.useRef<HTMLDivElement>(null);

  /* `cmdk` impose `autocomplete="off"` APRÈS les props, donc rien ne le change par elles.
     Or Chrome ignore `off` pour une carte bancaire, et un choix posé parmi d'autres champs
     compte dans sa devinette : la consigne se pose sur le nœud, une fois monté. */
  /* `cmdk` pose aussi APRÈS les props son propre `id` (celui de son libellé) et
     `aria-expanded="true"` en permanence : le libellé d'un formulaire ne s'accrochait pas au
     champ, et un lecteur d'écran l'annonçait toujours ouvert. Les trois se posent donc sur le
     nœud, comme dans `SearchPicker`, et son `aria-labelledby` (un libellé caché et vide, qui
     l'emporterait sur `aria-label`) est retiré. */
  React.useLayoutEffect(() => {
    const n = champ.current;
    if (!n) return;
    n.setAttribute('autocomplete', NO_AUTOFILL);
    n.setAttribute('aria-expanded', String(ouvert && !disabled));
    if (id) n.id = id;
    n.removeAttribute('aria-labelledby');
  });

  /* Les deux règles vivent dans `combobox.logic.ts`, où elles sont éprouvées :
     ce qui compte comme choix, et ce que le champ montre. */
  const choices = React.useMemo(() => realChoices(options), [options]);
  // Dans une correction en place, le cadre et les deux boutons sont ceux d'`InPlace`.
  const enPlace = useListInPlace(ouvert && !disabled);
  const contenu = displayedText(options, value, ouvert, frappe);
  const invite = displayedPlaceholder(options, value, ouvert, placeholder);

  const close = () => {
    setOuvert(false);
    setFrappe('');
  };

  return (
    <CommandPrimitive
      // Le filtrage est STRICT, pas le tri flou de cmdk : chaque mot tapé doit
      // se lire dans le libellé, accents ignorés. Voir `matchScore`.
      filter={(libelle, frappe, motsCles) => matchScore(libelle, frappe, motsCles)}
      loop
      // La liste s'ouvre sur la valeur retenue, pas sur la première : Entrée ne la remplace pas.
      defaultValue={enPlace ? realChoices(options).find((o) => o.value === value)?.label : undefined}
      className="w-full"
      onKeyDown={(e) => {
        if (e.key === 'Escape') { close(); return; }
        // Tab va aux boutons, que la liste couvre : elle se referme d'abord.
        if (enPlace && ouvert && e.key === 'Tab') { flushSync(close); return; }
        // La flèche bas ouvre la liste ; le focus seul ne l'ouvre pas (un panneau qui rend le
        // focus au champ la rouvrait par-dessus).
        if (!ouvert && e.key === 'ArrowDown') setOuvert(true);
      }}
    >
      <Popover open={ouvert && !disabled} onOpenChange={(o) => !o && close()}>
        <AncreDeListe frame={enPlace?.frame}>
          <div
            ref={ancre}
            className={cn(
              'flex h-(--arq-control-sm) w-full items-center gap-sm rounded-control',
              // Les mêmes traits que la gâchette de `Select`, au pixel : un
              // champ à menu doit avoir la même tête, court ou long.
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
              value={contenu}
              onValueChange={(v) => {
                setFrappe(v);
                setOuvert(true);
              }}
              onMouseDown={() => setOuvert(true)}
              placeholder={invite}
              aria-label={ariaLabel}
              className={cn(
                // La graisse d'`Input` (balayage du 15/11/2026) : un champ cherchable reste un champ.
                'min-w-0 flex-1 bg-transparent text-caption text-text outline-none',
                'placeholder:font-normal placeholder:text-text-muted',
                enPlace && IN_PLACE_TEXT,
              )}
            />
            <Icon
              role="expand"
              size="sm"
              className={cn(
                'shrink-0 text-text-subtle transition-transform',
                ouvert && 'rotate-180',
              )}
            />
          </div>
        </AncreDeListe>

        <PopoverContent
          // valeur-en-dur-ok: largeur plancher de la liste, mesurée sur les libellés
          className={cn('w-[var(--radix-popover-trigger-width)] min-w-[220px] p-0', enPlace && 'flex flex-col overflow-hidden')}
          /* Le focus ne quitte jamais le champ : on tape pendant que la liste
             se resserre. Sans ça, la première frappe partirait dans le vide. */
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          /*
            Le clic qui OUVRE le champ tombe « hors » de la liste — elle vient à
            peine de paraître, et le curseur est resté sur le champ. Radix la
            refermait donc aussitôt : le champ gardait sa valeur affichée, et la
            première frappe s'y ajoutait — « SEMATIC » puis « FERMA » donnait
            « SEMATICFERMA », et plus aucun choix ne correspondait.

            Sur un champ vide le défaut ne se voyait pas, ce qui explique qu'il
            ait survécu au correctif du 04/09/2026.
          */
          onInteractOutside={(e) => {
            if (ancre.current?.contains(e.target as Node)) e.preventDefault();
          }}
          /* De quoi ne pas se coller au bord quand le champ est en bas d'un
             panneau : la liste se retourne au-dessus plutôt que de s'écraser. */
          collisionPadding={8}
        >
          {/*
            **La densité d'un MENU, pas celle de la palette.** Sans ce
            fournisseur, `CommandItem` et `CommandEmpty` héritaient de la taille
            par défaut : entrées de 35,6 px, retraits de seize, état vide à
            `px-base py-xl` pour une ligne de texte. Louis, le 30/08/2026 : « je
            les trouve grossiers, avec un padding de tous les côtés inutile ».

            Ce composant s'adresse directement à `cmdk` — il lui faut son champ
            et son ancrage — donc il ne pouvait pas hériter de la taille par
            `Command`. Il la déclare.
          */}
          <CommandSizeProvider size="sm">
            {/*
              **Treize entières, et pas douze et demie.** Deux exigences se
              rejoignent ici. Une entrée coupée en deux se lit comme un défaut
              même quand elle sert d'indice de défilement — Louis l'a signalé deux
              fois, sur le sélecteur d'agence. Et la liste doit montrer assez de
              choix pour qu'on n'ait pas à faire défiler pour chercher : à 240
              pixels elle montrait sept marques sur trois cents. 13 × 24 + 4 + 4
              = 320, la hauteur que `main` avait retenue, tombe juste.
            */}
            {/* Entrées de 28 px depuis le 12/11/2026 : 11 × 28 + 4 + 4 = 316, toujours entières. */}
            {/* valeur-en-dur-ok: onze entrées entières et le rembourrage */}
            <CommandList className={cn('max-h-[calc(11*var(--arq-control-sm)+var(--spacing-sm))]', enPlace && 'min-h-0 flex-1')}>
              <CommandEmpty>Aucun choix ne correspond.</CommandEmpty>
              {choices.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  keywords={o.keywords ? [...o.keywords] : undefined}
                  onSelect={() => {
                    onValue(o.value);
                    close();
                  }}
                  className={cn(
                    o.value === value && 'bg-info-bg font-semibold text-on-info-bg',
                  )}
                >
                  {o.label}
                </CommandItem>
              ))}
            </CommandList>
          </CommandSizeProvider>
          {enPlace?.actions}
        </PopoverContent>
      </Popover>
    </CommandPrimitive>
  );
}
