import '../_lib/modalite';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { Icon } from '../icon/icon.web';
import { IconButton } from '../icon-button/icon-button.web';
import { NavDot, NavTarget, type NavItem } from '../nav-list/nav-list.web';
import { SegmentedTabs, type Segment } from '../segmented-tabs/segmented-tabs.web';
import { Skeleton } from '../skeleton/skeleton.web';
import { RecordSkeleton } from '../section-skeleton/section-skeleton.web';
import { cn } from '../_lib/cn';
import { marqueGlissante, useGlissement, type Place } from '../_lib/glissement';

/*
  LE CHARGEMENT D'UNE RUBRIQUE SE VOIT (audit design du 11/10/2026, A1-03,
  A1-B-02). Une rubrique vient du serveur : entre le clic et sa réponse, rien
  ne bougeait, et la nouvelle s'ouvrait au défilement de l'ancienne. Le cadre
  partage donc avec sa zone un état « en chargement » : la rangée l'allume au
  clic, la zone remonte en haut et montre un squelette jusqu'à la réponse.
*/
type ChargementDeZone = {
  busy: boolean; setBusy: (busy: boolean) => void; zone: React.RefObject<HTMLDivElement | null>;
  /** Où se pose la seconde rangée d'onglets : au-dessus de la zone, à gauche de la colonne d'informations. */
  sousRangee: HTMLElement | null;
  setSousRangee: (el: HTMLElement | null) => void;
};
const ContexteDeZone = React.createContext<ChargementDeZone | null>(null);

/**
 * Pour la rangée d'une application : dire que la zone charge (le squelette
 * paraît, le défilement remonte). Nul hors d'un `RecordLayout`.
 */
export function useRecordZone() {
  const c = React.useContext(ContexteDeZone);
  return React.useMemo(() => (c ? {
    busy: c.busy,
    setBusy: (busy: boolean) => {
      c.setBusy(busy);
      if (busy) c.zone.current?.scrollTo({ top: 0 });
    },
  } : null), [c]);
}

/*
  LA MISE EN PAGE D'UNE FICHE : LES RUBRIQUES EN RANGÉE SOUS L'EN-TÊTE, LA ZONE
  DESSOUS, SUR TOUTE LA LARGEUR (Thomas, 04/11/2026).

  Jusque-là, les rubriques vivaient dans un rail de 284 px à gauche, et la zone
  lue se partageait ce qui restait. Thomas veut tous les menus de page à
  l'horizontale, comme les onglets d'une fiche Intercom ou Linear : la rangée
  se lit d'un coup d'œil sous le nom de l'objet, et la zone prend la page. Les
  sous-rubriques (les sections de Photos, les composants sous Données
  techniques, les cinq entrées de la Maintenance) se lisent dans une seconde
  rangée, en pastilles, qui ne paraît que quand on est dans leur rubrique.

  Le composant garde son nom et ses props : les trente écrans qui le posent
  n'ont rien à changer. Il tient toujours le mono-zone : la page ne défile pas,
  seule la zone défile, et la rangée reste en vue.
*/

export interface RecordLayoutProps {
  children: React.ReactNode;
  /** Ce que l'hôte impose de hauteur ou de bordure. La fiche ne le sait pas. */
  className?: string;
}

/**
 * Le cadre : la rangée des rubriques, puis la zone.
 *
 * MONO-ZONE : la zone a son propre défilement, la page n'en a pas. Sans quoi
 * les rubriques disparaissent dès qu'on descend dans la fiche, et on ne sait
 * plus où l'on est.
 */
export function RecordLayout({ children, className = '' }: RecordLayoutProps) {
  const [busy, setBusy] = React.useState(false);
  const zone = React.useRef<HTMLDivElement | null>(null);
  const [sousRangee, setSousRangee] = React.useState<HTMLElement | null>(null);
  const valeur = React.useMemo(() => ({ busy, setBusy, zone, sousRangee, setSousRangee }), [busy, sousRangee]);
  return (
    <ContexteDeZone.Provider value={valeur}>
      {/* Deux boîtes : une requête de conteneur ne s'applique pas à l'élément qui
          EST le conteneur. L'extérieure se mesure, l'intérieure porte la colonne.
          LA BARRE D'ONGLETS PRINCIPALE COUVRE TOUTE LA LARGEUR, la colonne d'informations
          commence sous son filet, et la seconde rangée ne couvre que la zone de gauche
          (Louis, 12/11/2026, d'après la maquette « Colonne ouverte »). */}
      <div className={`@container/fiche flex flex-col overflow-hidden bg-bg ${className}`}>
        <div className="flex min-h-0 flex-1 flex-col items-stretch overflow-hidden">
          {children}
        </div>
      </div>
    </ContexteDeZone.Provider>
  );
}

export interface RecordRailProps {
  /** Ce que ce menu parcourt, pour l'annoncer aux lecteurs d'écran. */
  ariaLabel: string;
  /**
   * La recherche de champ. Absente = pas de bouton : une loupe qui n'ouvre rien
   * vaut moins que pas de loupe.
   */
  recherche?: { label: string; onOuvrir: () => void };
  /**
   * La bascule, quand l'objet a deux familles de rubriques. Un objet qui n'en a
   * qu'une n'affiche pas un groupe d'onglets à un seul onglet.
   */
  onglets?: {
    ariaLabel: string;
    value: string;
    onChange: (id: string) => void;
    segments: readonly Segment[];
  };
  items: readonly NavItem[];
  current?: string;
  onChoose: (id: string) => void;
  /**
   * Au bout de la rangée principale, tout à droite : un geste qui n'est pas un onglet (le
   * bouton « Informations » qui rouvre la colonne d'informations, 12/11/2026).
   */
  fin?: React.ReactNode;
  /**
   * Au bout de la SECONDE rangée, tout à droite : un geste sur le contenu de la rubrique
   * (« Tout afficher » / « Masquer les vides », 09/12/2026). Sans seconde rangée, il se pose
   * au bout de la rangée principale, avant `fin`.
   */
  subEnd?: React.ReactNode;
}

/*
  La rangée rentre sa marge de gauche d'autant que le premier onglet porte de
  retrait intérieur : son libellé tombe ainsi sur la verticale du titre de
  l'en-tête et du contenu, au lieu de huit pixels plus loin. Elle défile de
  côté quand la largeur manque, sans barre : l'onglet courant est ramené en vue.
*/
const RANGEE = 'relative -mx-sm flex h-[calc(var(--arq-control-md)+var(--spacing-xs))] min-w-0 flex-1 items-stretch gap-xxs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** La rubrique mère de `current` : celle dont les enfants le portent, ou qui le porte elle-même. */
function mereDe(items: readonly NavItem[], current?: string): NavItem | undefined {
  if (!current) return undefined;
  return items.find((i) => i.children?.length && (i.id === current || i.children.some((e) => e.id === current)));
}

/**
 * Les rubriques en une rangée d'onglets, sous l'en-tête de la fiche. L'onglet
 * courant porte la couleur d'action et un trait ; les autres se lisent en
 * retrait. La recherche de champ, s'il y en a une, est une loupe au bout de la
 * rangée. Une rubrique à sous-rubriques les déplie dans une seconde rangée,
 * en pastilles sur le gris de la surface.
 */
export function RecordRail({
  ariaLabel,
  recherche,
  onglets,
  items,
  current,
  onChoose,
  fin,
  subEnd,
}: RecordRailProps) {
  const rangee = React.useRef<HTMLDivElement>(null);
  const sousRangee = React.useRef<HTMLDivElement>(null);
  const zoneDeRangee = React.useContext(ContexteDeZone)?.sousRangee ?? null;

  const mere = mereDe(items, current);
  /* UN ENFANT QUI PORTE LA CLÉ DE SA MÈRE FAIT DE CELLE-CI UN CONTENEUR
     (« Toutes » sous Photos, « Synthèse » sous Maintenance, « Générales » sous
     Données techniques) : l'onglet de la mère s'allume dès qu'on est chez elle
     ou chez l'un des siens, et c'est la pastille du dessous qui dit lequel. */
  const ongletCourant = mere ? mere.id : current;
  /* LE TRAIT GLISSE (Louis, 15/12/2026, ticket 1246t8z9byf) : d'un onglet à l'autre, le trait du
     courant passe de l'onglet quitté à l'onglet pris, au rythme de la barre du bas de myArquos ;
     chaque rangée a le sien. Changer de rubrique mère ne fait pas glisser celui de la seconde. */
  const traitPrincipal = useGlissement(rangee, ongletCourant, { groupe: items.map((i) => i.id).join(' ') });
  const traitSecond = useGlissement(sousRangee, current, {
    groupe: mere ? `${mere.id}:${mere.children?.map((e) => e.id).join(' ') ?? ''}` : '',
  });

  // L'onglet courant se montre : une rubrique du bout de la rangée s'ouvrait coupée au bord.
  React.useEffect(() => {
    for (const r of [rangee.current, sousRangee.current]) {
      r?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [current]);

  // Les flèches passent d'un onglet à l'autre sans tabuler à travers chacun.
  // Elles déplacent le FOCUS, pas la rubrique : un onglet est un lien, et un
  // lien s'ouvre quand on le choisit, pas quand on le survole au clavier.
  const auClavier = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    const onglets = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a, button:not([disabled])'));
    const i = onglets.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    onglets[(i + pas + onglets.length) % onglets.length]?.focus();
  };

  /*
    Un menu d'UNE rubrique ne mène nulle part (design-eu, critique
    indépendante P9) : sur une fiche Écart, « Constat » seul occupait une
    rangée. Sans recherche ni bascule, il se retire et le contenu prend la
    place. Deux rubriques et plus, il revient.

    MAIS LE FILET RESTE (Louis, 13/12/2026, sur la fiche d'une astreinte : « il manque juste une
    ligne de séparation entre le header et le reste ») : sans onglet, la rangée devient ce seul
    filet, sur toute la largeur, comme celui d'une rangée d'onglets. Il garde au bout `fin` (le
    bouton « Informations » qui rouvre la colonne : sans lui, une fiche d'un seul onglet ne
    pouvait plus la rouvrir) et `subEnd` ; un bouton qui ne rend rien laisse le filet seul.
  */
  if (items.length <= 1 && !recherche && !onglets) {
    return (
      <div role="presentation" data-role="filet-de-fiche" className="shrink-0 border-b border-border-soft bg-bg">
        {/* valeur-en-dur-ok: requête de conteneur à 640 px, la largeur où la fiche quitte le téléphone */}
        <div className="flex items-center justify-end gap-sm px-base @min-[640px]/fiche:px-xl">
          {subEnd ? <span className="flex shrink-0 items-center">{subEnd}</span> : null}
          {fin ? <span className="flex shrink-0 items-center">{fin}</span> : null}
        </div>
      </div>
    );
  }

  /*
    LES ONGLETS, PRINCIPAUX ET SECONDAIRES, D'UN SEUL DESSIN (Louis, 12/11/2026) :
    texte, trait de 2 px sous l'onglet choisi, collé au filet de la rangée, droit ;
    l'onglet choisi passe en graisse 600 (celle de l'entrée active de la barre
    latérale) sans pousser ses voisins, la place du gras étant réservée. Plus de
    pastilles pour les sous-rubriques. Fond blanc : le gris est réservé à la barre
    latérale. Une rangée qui déborde montre ses chevrons.
  */
  const onglet = (i: NavItem, actif: boolean, trait: Place | null) => (
    <NavTarget
      key={i.id}
      href={i.href}
      disabled={i.disabled}
      aria-current={actif ? 'page' : undefined}
      onActivate={() => onChoose(i.id)}
      className={classeDOnglet(actif, i.empty, trait !== null)}
    >
      <TexteDOnglet label={i.label} />
      {i.dot ? <NavDot /> : null}
    </NavTarget>
  );

  /* La seconde rangée, sous son propre filet, au-dessus de la zone : dans un cadre, elle
     ne couvre que la zone de gauche (la colonne d'informations commence sous la barre). */
  const seconde = mere?.children?.length ? (
    // valeur-en-dur-ok: requête de conteneur à 640 px, la largeur où la fiche quitte le téléphone
    <nav aria-label={mere.label} className="relative flex shrink-0 items-center border-b border-border-soft bg-bg px-base @min-[640px]/fiche:px-xl">
      <div
        ref={sousRangee}
        role="presentation"
        onKeyDown={auClavier}
        data-role="defilement-du-rail"
        className={RANGEE}
      >
        <TraitGlissant place={traitSecond} />
        {mere.children.map((e) => onglet(e, e.id === current, traitSecond))}
      </div>
      <Chevrons rangee={sousRangee} />
      {subEnd ? <span className="ml-sm flex shrink-0 items-center">{subEnd}</span> : null}
    </nav>
  ) : null;

  return (
    <>
    <nav aria-label={ariaLabel} className="shrink-0 border-b border-border-soft bg-bg">
      {/* valeur-en-dur-ok: requête de conteneur à 640 px, la largeur où la fiche quitte le téléphone */}
      <div className="relative flex items-center gap-sm px-base @min-[640px]/fiche:px-xl">
        <div ref={rangee} role="presentation" onKeyDown={auClavier} data-role="defilement-du-rail" className={RANGEE}>
          <TraitGlissant place={traitPrincipal} />
          {items.map((i) => onglet(i, i.id === ongletCourant, traitPrincipal))}
        </div>
        <Chevrons rangee={rangee} />

        {onglets ? (
          <SegmentedTabs
            ariaLabel={onglets.ariaLabel}
            value={onglets.value}
            onChange={onglets.onChange}
            segments={onglets.segments}
            className="shrink-0"
          />
        ) : null}

        {recherche ? (
          /* La loupe au bout de la rangée : le libellé devient son nom accessible et son infobulle. */
          <IconButton
            variant="ghost"
            size="sm"
            label={recherche.label}
            title={recherche.label}
            icon={<Icon role="search" size="sm" />}
            onClick={recherche.onOuvrir}
            className="shrink-0"
          />
        ) : null}
        {subEnd && !seconde ? <span className="flex shrink-0 items-center">{subEnd}</span> : null}
        {fin ? <span className="flex shrink-0 items-center">{fin}</span> : null}
      </div>

    </nav>
    {seconde ? (zoneDeRangee ? createPortal(seconde, zoneDeRangee) : seconde) : null}
    </>
  );
}

/**
 * Le trait de l'onglet courant, dessiné une fois par rangée et posé sous l'onglet courant : il
 * glisse d'un onglet à l'autre. Il couvre l'onglet entier et dessine son trait de 2 px en retrait
 * de `sm` de chaque côté, au ras du filet, comme le faisait l'onglet lui-même.
 */
function TraitGlissant({ place }: { place: Place | null }) {
  const marque = marqueGlissante(place);
  return (
    <span aria-hidden="true" data-role="trait-glissant" style={marque.style} className={cn(marque.className, 'bottom-0')}>
      <span className="absolute inset-x-sm bottom-0 h-xxs bg-primary" />
    </span>
  );
}

/**
 * Le dessin d'un onglet, principal ou secondaire : un seul, partagé par `RecordRail` et `SubTabs`.
 * `trait` : la rangée porte le trait qui glisse ; sinon (avant la première mesure, au rendu du
 * serveur) l'onglet courant dessine le sien.
 */
function classeDOnglet(actif: boolean, vide?: boolean, trait?: boolean) {
  return cn(
    /* Le trait du courant (2 px) se pose au ras du filet de la rangée. Il le recouvrait par un
       `-mb-px`, mais la rangée défile de côté, donc rogne aussi en hauteur : le pixel débordant
       était coupé et le trait se lisait à 1 px (Louis, 12/11/2026). */
    /* Le focus, au clavier seulement, en anneau fin DANS l'onglet : un contour extérieur était
       rogné haut et bas par la rangée qui défile, et ne laissait que deux traits verticaux
       bleus de part et d'autre de l'onglet (Louis, 12/11/2026). */
    'relative flex shrink-0 items-center gap-xs whitespace-nowrap rounded-control px-sm text-small font-medium outline-none',
    'focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-primary)] [:root[data-modalite=pointeur]_&]:focus-visible:shadow-none',
    'disabled:pointer-events-none disabled:opacity-50',
    actif
      ? cn('font-semibold text-primary', !trait && 'after:absolute after:inset-x-sm after:bottom-0 after:h-xxs after:bg-primary')
      : vide
        /* Atténuée, jamais éteinte, et lisible : `textSubtle` n'est pas une couleur de texte. Ce qui la
           distingue d'un onglet plein est le poids, pas le contraste. */
        ? 'font-normal text-text-muted hover:text-text'
        : 'text-text-muted hover:text-text',
  );
}

/** Le libellé d'un onglet, la place du gras réservée : l'onglet choisi passe en gras sans pousser ses voisins. */
function TexteDOnglet({ label }: { label: string }) {
  return <span data-texte={label} className="inline-grid after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-texte)]">{label}</span>;
}

export interface SubTab {
  id: string;
  label: string;
  /** Ignoré : les onglets ne portent plus de compte (Louis, 12/11/2026). */
  count?: number | string;
  /** Un point rouge après le libellé, dans l'onglet : il y a du nouveau. Le trait du courant passe dessous (Louis, 31/12/2026). */
  alerte?: boolean;
}

export interface SubTabsProps {
  /** Ce que la rangée choisit : « Filtrer le fil », « Source ». */
  ariaLabel: string;
  value: string;
  onChange: (id: string) => void;
  tabs: readonly SubTab[];
  className?: string;
  /**
   * Le menu d'un onglet (un `IconButton` « ⋯ » et son menu), posé contre son libellé.
   * Toujours visible sur l'onglet choisi, au survol et au clavier sur les autres :
   * il dit que l'onglet se règle sans encombrer la rangée.
   */
  menu?: (tab: SubTab, actif: boolean) => React.ReactNode;
  /** L'ordre se change en faisant glisser un onglet : rend les identifiants dans leur nouvel ordre. */
  onReorder?: (ids: string[]) => void;
  /** Ce qui suit le dernier onglet, dans la rangée : le « + » qui en ajoute un. */
  after?: React.ReactNode;
}

/**
 * Une barre d'onglets secondaire : la vue d'un contenu, choisie parmi plusieurs
 * (Louis, 12/11/2026 : une rangée de pastilles à sélection EXCLUSIVE est une barre
 * d'onglets, pas des boutons). Le dessin des sous-rubriques de `RecordRail` :
 * texte, l'onglet choisi en gras avec son trait de 2 px collé au filet, même
 * hauteur, chevrons quand elle déborde. Posée sous la barre principale, d'un bord
 * à l'autre. Les pastilles à sélection MULTIPLE restent des `FilterChips`.
 */
export function SubTabs({ ariaLabel, value, onChange, tabs, className, menu, onReorder, after }: SubTabsProps) {
  const [glisse, setGlisse] = React.useState<{ de: number; vers: number } | null>(null);
  const rangee = React.useRef<HTMLDivElement>(null);
  /* Le trait glisse (15/12/2026) ; un onglet qui a son menu le porte sur son groupe, menu compris. */
  const trait = useGlissement(rangee, value, {
    groupe: tabs.map((t) => t.id).join(' '),
    trouver: (r) => {
      const t = r.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      const groupe = t?.closest<HTMLElement>('[data-onglet]');
      return groupe && r.contains(groupe) ? groupe : t;
    },
  });
  // L'onglet choisi est ramené dans la RANGÉE, à l'horizontale seulement (Ombeline, 17/11/2026) :
  // `scrollIntoView` fait aussi défiler la page, et un formulaire qui porte des onglets plus bas
  // (« Ce qu'on remettra » de Nouvelle affaire) s'ouvrait au milieu.
  React.useEffect(() => {
    const r = rangee.current;
    const t = r?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!r || !t) return;
    const a = r.getBoundingClientRect();
    const b = t.getBoundingClientRect();
    if (b.left < a.left) r.scrollLeft -= a.left - b.left;
    else if (b.right > a.right) r.scrollLeft += b.right - a.right;
  }, [value]);
  // Un tablist : les flèches passent d'un onglet à l'autre et le choisissent.
  const auClavier = (e: React.KeyboardEvent, i: number) => {
    const pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const j = (i + pas + tabs.length) % tabs.length;
    rangee.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[j]?.focus();
    onChange(tabs[j].id);
  };
  return (
    // valeur-en-dur-ok: requête de conteneur à 640 px, la largeur où la fiche quitte le téléphone
    <div className={cn('relative flex shrink-0 items-center border-b border-border-soft bg-bg px-base @min-[640px]/fiche:px-xl', className)}>
      <div ref={rangee} role="tablist" aria-label={ariaLabel} className={RANGEE}>
        <TraitGlissant place={trait} />
        {tabs.map((t, i) => {
          const actif = t.id === value;
          const leMenu = menu?.(t, actif) ?? null;
          const onglet = (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={actif}
              tabIndex={actif ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={(e) => auClavier(e, i)}
              /* Avec son menu, l'onglet laisse au groupe le trait du courant : il passe sous le « ⋯ » (Louis, 01/12/2026). */
              className={cn(classeDOnglet(actif, false, trait !== null), leMenu && 'pr-xxs after:hidden')}
            >
              <TexteDOnglet label={t.label} />
              {t.alerte ? <NavDot label="à regarder" /> : null}
            </button>
          );
          if (!menu && !onReorder) return onglet;
          /* L'onglet et son menu côte à côte : deux contrôles, jamais un bouton dans un bouton. */
          const marque = glisse && glisse.vers === i && glisse.de !== i ? (glisse.de < i ? 'droite' : 'gauche') : null;
          return (
            <div
              key={t.id}
              role="presentation"
              data-onglet={t.id}
              draggable={onReorder ? true : undefined}
              onDragStart={onReorder ? (e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', t.id); setGlisse({ de: i, vers: i }); } : undefined}
              onDragOver={onReorder ? (e) => { if (!glisse) return; e.preventDefault(); if (glisse.vers !== i) setGlisse({ ...glisse, vers: i }); } : undefined}
              onDrop={onReorder ? (e) => {
                e.preventDefault();
                if (glisse && glisse.de !== glisse.vers) {
                  const ids = tabs.map((x) => x.id);
                  const [id] = ids.splice(glisse.de, 1);
                  ids.splice(glisse.vers, 0, id);
                  onReorder(ids);
                }
                setGlisse(null);
              } : undefined}
              onDragEnd={onReorder ? () => setGlisse(null) : undefined}
              className={cn(
                'group/onglet relative flex shrink-0 items-stretch',
                leMenu && actif && !trait && 'after:pointer-events-none after:absolute after:inset-x-sm after:bottom-0 after:h-xxs after:bg-primary',
                leMenu && 'pr-sm',
                glisse?.de === i && 'opacity-50',
                /* Où l'onglet tombera : un trait de 2 px du côté où il s'insère. */
                marque && 'before:absolute before:inset-y-xs before:w-xxs before:rounded-full before:bg-primary',
                marque === 'gauche' && 'before:left-0',
                marque === 'droite' && 'before:right-0',
              )}
            >
              {onglet}
              {leMenu ? (
                /* Le « ⋯ » collé au libellé, en petit : il appartient à l'onglet, pas à la rangée. */
                <span className={cn('flex items-center [&_button]:size-5 [&_button]:rounded-sm [&_svg]:size-3', actif ? 'opacity-100' : 'opacity-0 group-hover/onglet:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100')}>
                  {leMenu}
                </span>
              ) : null}
            </div>
          );
        })}
        {after ? <div className="flex shrink-0 items-center pl-xxs">{after}</div> : null}
      </div>
      <Chevrons rangee={rangee} />
    </div>
  );
}

/**
 * Les chevrons d'une rangée qui déborde (Louis, 12/11/2026) : à droite tant qu'il
 * reste des onglets à droite, à gauche dès qu'on a défilé, sur un fondu blanc ;
 * un clic avance d'un peu plus d'une demi-rangée. Ils disparaissent en bout de course.
 */
function Chevrons({ rangee }: { rangee: React.RefObject<HTMLDivElement | null> }) {
  const [bords, setBords] = React.useState({ avant: false, apres: false, gauche: 0, droite: 0, retrait: 0 });
  React.useEffect(() => {
    const r = rangee.current;
    const parent = r?.parentElement;
    if (!r || !parent) return;
    const mesurer = () => {
      const a = r.getBoundingClientRect();
      const p = parent.getBoundingClientRect();
      const droite = Math.round(p.right - a.right);
      /* Le chevron de droite tombe sur la marge de la rangée, jamais plus loin (Louis,
         13/11/2026) : la rangée sort de 8 px de sa marge quand rien ne la suit, et le
         chevron de la seconde barre se posait 8 px à droite de celui de la première.
         Le fondu, lui, couvre la rangée jusqu'à son bord. */
      const marge = Math.round(parseFloat(getComputedStyle(parent).paddingRight) || 0);
      const suivant = {
        avant: r.scrollLeft > 1,
        apres: r.scrollLeft + r.clientWidth < r.scrollWidth - 1,
        gauche: Math.round(a.left - p.left),
        droite,
        retrait: Math.max(0, marge - droite),
      };
      setBords((b) => (b.avant === suivant.avant && b.apres === suivant.apres && b.gauche === suivant.gauche && b.droite === suivant.droite && b.retrait === suivant.retrait ? b : suivant));
    };
    mesurer();
    r.addEventListener('scroll', mesurer, { passive: true });
    const taille = new ResizeObserver(mesurer);
    taille.observe(r);
    taille.observe(parent);
    return () => { r.removeEventListener('scroll', mesurer); taille.disconnect(); };
  }, [rangee]);
  const aller = (sens: 1 | -1) => {
    const r = rangee.current;
    r?.scrollBy({ left: sens * Math.round(r.clientWidth * 0.6), behavior: 'smooth' });
  };
  return (
    <>
      {bords.avant ? (
        // valeur-en-dur-ok: empilement local, les chevrons au-dessus de la rangée qui défile
        <span className="pointer-events-none absolute inset-y-0 z-10 flex items-center bg-linear-to-r from-bg from-60% to-transparent pr-xl" style={{ left: bords.gauche }}>
          <IconButton variant="ghost" size="sm" className="pointer-events-auto" label="Onglets précédents" icon={<Icon role="previous" size="sm" />} onClick={() => aller(-1)} />
        </span>
      ) : null}
      {bords.apres ? (
        // valeur-en-dur-ok: empilement local, les chevrons au-dessus de la rangée qui défile
        <span className="pointer-events-none absolute inset-y-0 z-10 flex items-center justify-end bg-linear-to-l from-bg from-60% to-transparent pl-xl" style={{ right: bords.droite, paddingRight: bords.retrait }}>
          <IconButton variant="ghost" size="sm" className="pointer-events-auto" label="Onglets suivants" icon={<Icon role="next" size="sm" />} onClick={() => aller(1)} />
        </span>
      ) : null}
    </>
  );
}

/*
  PLUS DE COMPTE DANS LES ONGLETS (Louis, 12/11/2026) : « Immeubles 2 », « Notes 0 » se
  retirent des barres d'onglets, principales et secondaires. Le `count` d'un `NavItem` ou d'un
  `SubTab` est accepté et ignoré ici ; une liste ou une rubrique dit son nombre elle-même.
*/

/**
 * La rangée pendant le chargement, à la même hauteur : sans elle, la fiche
 * s'ouvre sans onglets, puis ils surgissent et la zone saute.
 */
export function RecordRailSkeleton() {
  return (
    // valeur-en-dur-ok: requête de conteneur à 640 px, la largeur où la fiche quitte le téléphone
    <div aria-hidden="true" className="shrink-0 border-b border-border-soft bg-bg px-base @min-[640px]/fiche:px-xl">
      <div className="flex h-[calc(var(--arq-control-md)+var(--spacing-xs))] items-center gap-base">
        {/* Cinq traits : de quoi occuper la rangée sans prétendre dire combien de rubriques arrivent. */}
        {Array.from({ length: 5 }, (_, i) => (
          /* Le squelette du design system, d'une seule couleur partout (Louis, 12/11/2026). */
          <Skeleton key={i} className="h-base w-5xl shrink-0 rounded-control" />
        ))}
      </div>
    </div>
  );
}

export interface RecordZoneProps {
  children: React.ReactNode;
  /**
   * La colonne d'informations, à droite de la zone (Louis, 12/11/2026, d'après Attio) :
   * 360 px, sous la barre d'onglets, séparée par un filet doux, avec son propre
   * défilement ; la même quel que soit l'onglet. Absente : la zone prend toute la largeur.
   */
  aside?: React.ReactNode;
  /** Le nom de la colonne pour un lecteur d'écran. */
  asideLabel?: string;
}

/**
 * La zone, avec son propre défilement.
 *
 * Un `div` et non un `main` : le shell porte déjà ce repère, et deux `main`
 * imbriqués sont une faute que les lecteurs d'écran signalent.
 */
export function RecordZone({ children, aside, asideLabel = 'Informations' }: RecordZoneProps) {
  const c = React.useContext(ContexteDeZone);
  const busy = c?.busy ?? false;
  // La seconde rangée d'onglets se pose ici, au-dessus de la zone, à gauche de la colonne.
  const zone = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {c ? <div ref={c.setSousRangee} className="contents" /> : null}
      <RecordZoneBody busy={busy} zoneRef={c?.zone}>{children}</RecordZoneBody>
    </div>
  );
  if (!aside) return zone;
  return (
    <div className="flex min-h-0 flex-1">
      {zone}
      {/* Le haut de la colonne (Louis, 12/11/2026) : le premier titre de groupe se pose de sorte que
          son filet, 8 px sous lui, tombe sur celui de la barre d'onglets secondaire (une commande
          plus 4 px de haut) : (32 + 4) − une ligne de titre − 8. Des jetons, pas une cote recopiée. */}
      {/* valeur-en-dur-ok: la colonne d'informations, 360 px (Charte) */}
      <aside aria-label={asideLabel} className="relative flex w-[360px] shrink-0 flex-col gap-xl overflow-y-auto border-l border-border-soft px-lg pt-[calc(var(--arq-control-md)+var(--spacing-xs)-var(--text-description--line-height)-var(--spacing-sm))] pb-base">
        {aside}
      </aside>
    </div>
  );
}

function RecordZoneBody({ busy, zoneRef, children }: { busy: boolean; zoneRef?: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  const c = { zone: zoneRef };
  return (
    // `@container` : ce qui s'y pose se règle sur la largeur de la zone, pas sur celle de
    // la fenêtre. Un panneau ouvert à côté (l'assistant) la rétrécit sans changer la fenêtre.
    // `relative` : la zone contient ce qui s'y pose en absolu. Sans elle, un texte pour lecteur
    // d'écran (`sr-only`, la description d'un ⓘ) prenait le `body` pour repère, échappait au
    // défilement de la zone et allongeait la page : toute la fenêtre défilait sous une longue
    // fiche (Louis, 22/12/2026, 1925 px pour une fenêtre de 768).
    <div ref={c?.zone} aria-busy={busy || undefined} className="@container relative min-h-0 min-w-0 flex-1 overflow-y-auto">
      {busy ? (
        /* Les marges de la page chargée (24 px de côté et sous les onglets), pas un dessin à part. */
        /* Les rubriques qui arrivent, dans leur format et sans carte (Louis, 09/12/2026). */
        <RecordSkeleton className="px-base pt-xl sm:px-xl" />
      ) : null}
      {/* `contents` : l'enveloppe n'existe pas pour la mise en page tant qu'on ne charge pas. */}
      <div className={busy ? 'hidden' : 'contents'}>{children}</div>
    </div>
  );
}
