'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { IN_PLACE_BARE, IN_PLACE_TEXT, useInPlaceControl, useListInPlace } from '../_lib/in-place-context';
import { Button } from '../button/button.web';
import { DrawnIcon, type IconDrawing } from '../icon/drawn-icon.web';
import { Icon } from '../icon/icon.web';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.web';
import { SearchField } from '../search-field/search-field.web';
import { COLUMNS, ROW, VISIBLE_ROWS, moveTo, scrollFor, visibleRange } from './icon-field.logic';

/** Une icône qu'on peut choisir : son identifiant, son nom en français, son dessin en deux tons. */
export interface IconChoice {
  id: string;
  name: string;
  drawing: IconDrawing;
}

export interface IconFieldProps {
  value: IconChoice;
  onValue: (icon: IconChoice) => void;
  /**
   * Va chercher les icônes, à la PREMIÈRE ouverture seulement : la page ne les porte pas. Rend de
   * quoi chercher dedans ; une recherche vide rend tout, dans l'ordre où le montrer.
   */
  load: () => Promise<(query: string) => readonly IconChoice[]>;
  /** Le nom du champ, pour un lecteur d'écran. */
  ariaLabel: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

type Catalogue = { etat: 'charge' } | { etat: 'panne' } | { etat: 'pret'; chercher: (query: string) => readonly IconChoice[] };

/**
 * Choisir une icône parmi toutes celles de Phosphor : le champ montre l'icône et son nom, et
 * s'ouvre sur une recherche et une grille.
 *
 * Mille cinq cents icônes ne se dessinent pas d'un coup : seules les rangées visibles existent
 * dans la page. Le focus reste donc sur la GRILLE, qui dit laquelle est active
 * (`aria-activedescendant`) : posé sur une icône, il se perdrait quand elle sort de l'écran.
 */
export function IconField({ value, onValue, load, ariaLabel, id, disabled = false, className }: IconFieldProps) {
  const [ouvert, setOuvert] = React.useState(false);
  // Dans une correction en place, le clic a déjà demandé à choisir : la grille s'ouvre avec le champ. Une fois
  // le cadre posé sur la valeur, pas avant.
  const ouvrirSeul = useInPlaceControl() !== null && !disabled;
  React.useEffect(() => { if (ouvrirSeul) setOuvert(true); }, [ouvrirSeul]);
  const enPlace = useListInPlace(ouvert);
  const [catalogue, setCatalogue] = React.useState<Catalogue>({ etat: 'charge' });
  const [essai, setEssai] = React.useState(0);
  const pret = catalogue.etat === 'pret';

  const charger = React.useRef(load);
  React.useLayoutEffect(() => { charger.current = load; });
  React.useEffect(() => {
    if (!ouvert || pret) return;
    let vivant = true;
    charger.current().then(
      (chercher) => { if (vivant) setCatalogue({ etat: 'pret', chercher }); },
      () => { if (vivant) setCatalogue({ etat: 'panne' }); },
    );
    return () => { vivant = false; };
  }, [ouvert, pret, essai]);

  return (
    <Popover open={ouvert && !disabled} onOpenChange={setOuvert}>
      {/* Le bouton est le SEUL repère de la grille : avec un second (`AncreDeListe`), elle s'ancrait à un bouton
          déjà retiré de la page, et s'ouvrait au coin de l'écran (Louis, 31/12/2026). */}
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-label={`${ariaLabel} : ${value.name}`}
          className={cn(
            // Les traits de `Combobox`, au jeton : un champ à liste a la même tête partout.
            'flex h-(--arq-control-sm) w-full items-center gap-sm rounded-control border border-border bg-bg px-md text-left text-caption text-text shadow-card',
            'focus-ring disabled:cursor-not-allowed disabled:opacity-50',
            enPlace && cn(IN_PLACE_BARE, IN_PLACE_TEXT, 'outline-none!'),
            className,
          )}
        >
          <DrawnIcon drawing={value.drawing} size="sm" />
          <span className="min-w-0 flex-1 truncate">{value.name}</span>
          <Icon role="expand" size="sm" className={cn('text-text-subtle transition-transform', ouvert && 'rotate-180')} />
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={ariaLabel} collisionPadding={8} {...(enPlace ? { sideOffset: 8, alignOffset: -8 } : {})} className="flex w-[min(22rem,calc(100vw-1rem))] flex-col overflow-hidden p-0">
        {catalogue.etat === 'pret' ? (
          <Grille chercher={catalogue.chercher} choisie={value.id} ariaLabel={ariaLabel} onChoisir={(c) => { onValue(c); setOuvert(false); }} />
        ) : (
          <div role="status" className="flex flex-col items-center justify-center gap-sm p-base text-description text-text-muted" style={{ height: ROW * VISIBLE_ROWS }}>
            {catalogue.etat === 'charge' ? 'Chargement des icônes…' : (
              <>
                Les icônes n’ont pas pu être chargées.
                <Button variant="outline" size="sm" onClick={() => { setCatalogue({ etat: 'charge' }); setEssai((n) => n + 1); }}>Réessayer</Button>
              </>
            )}
          </div>
        )}
        {enPlace?.actions}
      </PopoverContent>
    </Popover>
  );
}

function Grille({ chercher, choisie, ariaLabel, onChoisir }: {
  chercher: (query: string) => readonly IconChoice[];
  choisie: string;
  ariaLabel: string;
  onChoisir: (c: IconChoice) => void;
}) {
  const base = React.useId();
  const [recherche, setRecherche] = React.useState('');
  const icones = React.useMemo(() => chercher(recherche.trim()), [chercher, recherche]);
  const depart = Math.max(0, icones.findIndex((c) => c.id === choisie));
  const [active, setActive] = React.useState(depart);
  const [haut, setHaut] = React.useState(0);
  const zone = React.useRef<HTMLDivElement>(null);
  const [debut, fin] = visibleRange(haut, icones.length);

  const montrer = (i: number) => {
    const z = zone.current;
    if (!z) return;
    z.scrollTop = scrollFor(i, z.scrollTop, z.clientHeight);
    setHaut(z.scrollTop);
  };
  // À l'ouverture, l'icône choisie est à l'écran.
  React.useLayoutEffect(() => {
    const z = zone.current;
    if (!z) return;
    z.scrollTop = scrollFor(depart, 0, z.clientHeight);
    setHaut(z.scrollTop);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois : ensuite, la personne défile
  }, []);

  const filtrer = (q: string) => {
    setRecherche(q);
    setActive(0);
    if (zone.current) zone.current.scrollTop = 0;
    setHaut(0);
  };

  return (
    <>
      <div className="p-sm">
        <SearchField autoFocus value={recherche} onChange={filtrer} label="Rechercher une icône"
          onEnter={recherche.trim() && icones.length ? () => onChoisir(icones[0]) : undefined}
          onArrowDown={icones.length ? () => { zone.current?.focus({ preventScroll: true }); montrer(active); } : undefined} />
      </div>
      <p role="status" className={icones.length ? 'sr-only' : 'px-md pb-md text-description text-text-muted'}>
        {icones.length ? (recherche.trim() ? `${icones.length} ${icones.length > 1 ? 'icônes trouvées' : 'icône trouvée'}` : '') : 'Aucune icône trouvée.'}
      </p>
      <div
        ref={zone}
        role="listbox"
        aria-label={ariaLabel}
        aria-activedescendant={active >= debut && active < fin ? `${base}-${active}` : undefined}
        tabIndex={icones.length ? 0 : -1}
        hidden={!icones.length}
        onScroll={(e) => setHaut(e.currentTarget.scrollTop)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (icones[active]) onChoisir(icones[active]);
            return;
          }
          const vers = e.metaKey || e.ctrlKey || e.altKey ? null : moveTo(e.key, active, icones.length);
          if (vers === null) return;
          e.preventDefault();
          setActive(vers);
          montrer(vers);
        }}
        className="group min-h-0 overflow-x-hidden overflow-y-auto border-t border-border-soft px-sm outline-none"
        style={{ height: ROW * VISIBLE_ROWS }}
      >
        <div className="relative" style={{ height: Math.ceil(icones.length / COLUMNS) * ROW }}>
          <div className="absolute inset-x-0 grid" style={{ top: (debut / COLUMNS) * ROW, gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}>
            {icones.slice(debut, fin).map((c, k) => {
              const i = debut + k;
              return (
                <div
                  key={c.id}
                  id={`${base}-${i}`}
                  role="option"
                  aria-selected={c.id === choisie}
                  aria-label={c.name}
                  aria-setsize={icones.length}
                  aria-posinset={i + 1}
                  title={c.name}
                  data-icon-id={c.id}
                  data-active={i === active ? '' : undefined}
                  onClick={() => onChoisir(c)}
                  style={{ height: ROW }}
                  className={cn(
                    'grid cursor-pointer place-items-center rounded-control text-text-muted hover:bg-bg-hover hover:text-text',
                    // L'anneau du clavier : seulement quand la grille a le focus.
                    'group-focus-visible:data-active:ring-2 group-focus-visible:data-active:ring-primary group-focus-visible:data-active:ring-inset',
                    c.id === choisie && 'bg-info-bg text-on-info-bg hover:bg-info-bg hover:text-on-info-bg',
                  )}
                >
                  <DrawnIcon drawing={c.drawing} size="lg" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
