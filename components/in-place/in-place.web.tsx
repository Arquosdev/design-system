'use client';

import * as React from 'react';

import { badgeVariants } from '../badge/badge.web';
import { Button } from '../button/button.web';
import { Checkbox } from '../checkbox/checkbox.web';
import { Combobox } from '../combobox/combobox.web';
import { DateField } from '../date-field/date-field.web';
import { toISO } from '../date-field/date-field.logic';
import {
  choiceMenu,
  dateText,
  editLabel,
  emptyText,
  isEmpty as estVide,
  splitMultipleChoice,
  type FieldOption,
} from '../field-row/field-row.logic';
import { Input } from '../input/input.web';
import { NO_AUTOFILL } from '../_lib/autofill';
import { cn } from '../_lib/cn';
import { useToast } from '../toast/toast.web';
import { InPlaceContext, type InPlaceControl } from '../_lib/in-place-context';
import {
  actionsSide,
  inPlaceChoices,
  numberDraft,
  numberKeys,
  parseNumber,
  readDraft,
  sameNumber,
  sameValue,
  traySide,
  CLEARED,
  SAVE_FAILED,
  type InPlaceKind,
  type InPlaceSave,
  type InPlaceValue,
} from './in-place.logic';

export type { InPlaceKind, InPlaceSave, InPlaceValue };

/** Ce que reçoit un éditeur propre à un champ : la saisie en cours, et comment la changer. */
export interface InPlaceEditor {
  /** La saisie en cours, pas encore enregistrée. */
  value: InPlaceValue;
  /** Change la saisie. N'enregistre RIEN : « Enregistrer » et « Annuler » restent ceux du champ. */
  onValue: (value: string | string[]) => void;
}

export interface InPlaceProps {
  /** Le nom du champ : « Hauteur (mm) ». Un lecteur d'écran l'entend avec la valeur et le geste. */
  label: string;
  /** La valeur brute, celle que l'éditeur reçoit. */
  value: InPlaceValue;
  /** Ce qui se lit au repos, quand ce n'est pas la valeur brute : « 3 000,00 € » pour `3000`. */
  display?: string;
  kind?: InPlaceKind;
  options?: readonly FieldOption[];
  /** Le jeu accepte une valeur hors liste : « Autre, saisir une valeur… ». */
  other?: boolean;
  /** L'éditeur de CE champ (un `SearchPicker` et sa ligne « + Nouveau … »), sans bouton à lui. */
  editor?: (editor: InPlaceEditor) => React.ReactNode;
  /**
   * Enregistre. Rendre une promesse : les boutons se grisent jusqu'à sa réponse ; résolue par un
   * texte, c'est le refus, dit sous le champ qui garde la saisie.
   */
  onSave?: (value: string | string[]) => InPlaceSave;
  /**
   * La correction se décide à PLUSIEURS champs (une adresse de connexion et son mot de passe) : la
   * valeur garde ses pointillés, et le clic ouvre le panneau de droite de l'appelant au lieu d'une
   * saisie sur place (Louis, 31/12/2026, ticket 1246t8zc1q4). À la place d'`onSave`, jamais à côté.
   */
  onEdit?: () => void;
  /** L'alignement de la valeur : à droite dans une colonne de montants. */
  align?: 'left' | 'right';
  /** L'unité, lue après la valeur et qui reste en place pendant la saisie : « min ». Avec `display`, seule la saisie la montre. */
  suffix?: string;
  /** Le mot d'une valeur vide, « Ajouter » par défaut. */
  empty?: string;
  /** La teinte d'une valeur qui dit un état : elle se lit en pastille. */
  tone?: 'success' | 'warning' | 'danger';
  /** La largeur mini de la saisie dans une cellule, en pixels. Sans effet dans une ligne de champ. */
  minWidth?: number;
  /** Ouvrir de l'extérieur : passer un nombre différent à chaque demande. */
  requestOpen?: number;
  /** Ouvert dès son arrivée dans la page : un champ qui paraît parce qu'on vient de le demander. */
  defaultOpen?: boolean;
  /**
   * La saisie à chaque frappe, pour un calcul qui se refait sous les yeux (le total d'un
   * chiffrage) ; `null` quand le champ se referme. Ce n'est PAS un enregistrement.
   */
  onDraft?: (value: InPlaceValue) => void;
  /**
   * Pourquoi CETTE PERSONNE ne corrige pas cette valeur (Louis, 30/12/2026, ticket 1246t8zbzhe) : elle se
   * lit en texte simple, sans pointillés, et un clic (ou Entrée) dit la phrase en bas de l'écran.
   * Passée à côté d'`onSave`, elle l'emporte.
   */
  refusal?: string;
  /** La valeur se lit mais ne s'ouvre pas en ce moment (un autre enregistrement est en cours). */
  disabled?: boolean;
  /** La raison d'une valeur ou sa provenance, au survol. */
  title?: string;
  id?: string;
  className?: string;
  /** Ce qui se lit au repos, quand un texte ne suffit pas. */
  children?: React.ReactNode;
}

const TONE_BADGE = { success: 'success', warning: 'warning', danger: 'destructive' } as const;

/** Le pointillé d'une valeur corrigible. Sa bordure et son retrait ne comptent pas dans la ligne. */
const POINTILLE = 'cursor-text border-b border-dashed pb-px -mb-xxs outline-none focus-ring';

/** L'entrée « Autre » du menu : elle ouvre la saisie libre, elle ne s'écrit pas. */
const AUTRE = '__autre__';

/** L'attribut d'une boîte dont la valeur prend toute la largeur (la colonne de valeur de `FieldRow`). */
export const IN_PLACE_BOX = { 'data-in-place-box': '' } as const;

/**
 * Une valeur qui se corrige en place : en pointillés, un clic l'ouvre.
 *
 * **Rien ne bouge** (Louis, 30/12/2026, ticket 1246t8zc08c : « quand tu cliques pour le modifier,
 * tout descend »). La valeur garde sa place, invisible ; la saisie se pose par-dessus, son texte
 * au pixel de celui qu'elle remplace, et les boutons aussi.
 *
 * **Toujours « Enregistrer » puis « Annuler »** (même ticket : « il faut un bouton enregistrer et
 * annuler, à chaque fois »), quel que soit le genre, et jamais d'enregistrement en silence.
 *
 * `FieldRow` s'en sert pour sa valeur, une cellule de tableau directement.
 */
export function InPlace(props: InPlaceProps) {
  const {
    label, value, display, kind = 'text', options = [], suffix, empty, tone, requestOpen, defaultOpen = false, editor, onEdit,
    refusal, disabled = false, align = 'left', title, id, className, children,
  } = props;
  const { announce } = useToast();
  const [ouvertDemande, setOuvert] = React.useState(defaultOpen && !disabled && !refusal && !onEdit);
  const ouvert = ouvertDemande && !refusal;

  // Ajusté pendant le rendu, pas dans un effet : l'effet dessinerait d'abord la valeur fermée.
  const [derniereDemande, setDerniereDemande] = React.useState(requestOpen);
  if (requestOpen !== derniereDemande) {
    setDerniereDemande(requestOpen);
    if (requestOpen !== undefined && !disabled && !refusal && !onEdit) setOuvert(true);
  }

  /* Le refus d'un champ déjà refermé sur sa valeur neuve (la page l'a montrée sans attendre le
     serveur) : il se rouvre avec la saisie et sa raison. Rien de ce qui est tapé ne se perd. */
  const [reprise, setReprise] = React.useState<Reprise | null>(null);
  const reprendre = React.useCallback((r: Reprise) => { setReprise(r); setOuvert(true); }, []);

  const repos = React.useRef<HTMLSpanElement>(null);
  const rendreLeFocus = React.useRef(false);
  const fermer = React.useCallback((focus: boolean) => {
    rendreLeFocus.current = focus;
    setReprise(null);
    setOuvert(false);
  }, []);
  React.useEffect(() => {
    if (ouvert || !rendreLeFocus.current) return;
    rendreLeFocus.current = false;
    // Écrit pendant qu'on ouvrait le champ suivant : le curseur y reste.
    const ailleurs = document.activeElement;
    if (ailleurs && ailleurs !== document.body) return;
    repos.current?.focus({ preventScroll: true });
  }, [ouvert]);

  const vide = estVide(value);
  const plusieurs = !display && Array.isArray(value) && value.length > 0;
  const texte = vide
    ? (refusal ? emptyText(false) : empty ?? emptyText(true))
    : display ?? (kind === 'date' ? dateText(value)
      : kind === 'number' && typeof value === 'string' ? numberDraft(value)
        : Array.isArray(value) ? value.join(', ') : value ?? '');
  // Une valeur mise en forme (« 4 h » pour 240) dit déjà son unité : `suffix` est celle de la saisie.
  const unite = suffix && !vide && display === undefined ? `\u00a0${suffix}` : '';
  const ouvrir = () => {
    if (refusal) announce(refusal, { tone: 'error' });
    else if (disabled) return;
    else if (onEdit) onEdit();
    else setOuvert(true);
  };
  /** Le clic qui termine une SÉLECTION dans la valeur (on la copie) n'ouvre pas le champ. */
  const selectionne = () => {
    const s = window.getSelection();
    return Boolean(s && !s.isCollapsed && s.toString().trim() && repos.current?.contains(s.anchorNode));
  };

  return (
    <>
      <span
        ref={repos}
        id={id}
        role="button"
        tabIndex={disabled || ouvert ? -1 : 0}
        aria-disabled={disabled || refusal ? true : undefined}
        aria-label={refusal ? `${label} : ${texte}${unite}` : editLabel(label, vide ? '' : `${texte}${unite}`)}
        title={title ?? refusal}
        data-refused={refusal ? '' : undefined}
        data-slot="in-place"
        data-kind={onEdit ? 'panel' : editor ? 'editor' : kind}
        aria-haspopup={onEdit && !refusal ? 'dialog' : undefined}
        data-in-place-open={ouvert ? '' : undefined}
        // Dans une ligne de tableau, corriger une cellule n'ouvre pas la ligne.
        onClick={(e) => { e.stopPropagation(); if (!selectionne()) ouvrir(); }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          e.stopPropagation();
          ouvrir();
        }}
        className={cn(
          'min-w-0 break-words', refusal ? 'cursor-not-allowed rounded-control outline-none focus-ring' : POINTILLE,
          // Un panneau s'ouvre : la main, pas la barre de saisie.
          onEdit && !refusal && 'cursor-pointer',
          kind === 'long' && 'whitespace-pre-line',
          align === 'right' && 'text-right tabular-nums',
          // Plusieurs valeurs, une sous l'autre, et UN pointillé sous le bloc : le clic ouvre tout le champ.
          plusieurs && 'inline-flex flex-col items-start',
          vide ? 'border-border text-text-muted' : 'border-text-subtle',
          // Une valeur d'état en pastille : la pastille dit le clic, le pointillé s'efface.
          tone && !vide && cn(badgeVariants({ variant: TONE_BADGE[tone] }), 'mb-0 border-solid pb-0'),
          className,
          // Invisible, jamais retirée : c'est elle qui tient la place.
          ouvert && 'invisible',
        )}
      >
        {children ?? (plusieurs && !vide
          ? (value as string[]).map((v) => <span key={v}>{options.find((o) => o.value === v)?.label ?? v}</span>)
          : `${texte}${unite}`)}
      </span>
      {ouvert ? <Saisie {...props} kind={kind} options={options} align={align} repos={repos} reprise={reprise} onReprendre={reprendre} onFermer={fermer} /> : null}
    </>
  );
}

// -------------------------------------------------------------------- saisie

/** Le rectangle du texte tel qu'il est peint : sa première ligne, et le nombre de lignes. */
function texteDe(el: HTMLElement): { boite: DOMRect; lignes: number; parent: HTMLElement } {
  const marche = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n = marche.nextNode();
  while (n && !n.textContent?.trim()) n = marche.nextNode();
  if (!n) return { boite: el.getBoundingClientRect(), lignes: 1, parent: el };
  const r = document.createRange();
  r.selectNodeContents(n);
  const rects = [...r.getClientRects()].filter((x) => x.width > 0);
  const hauts = new Set(rects.map((x) => Math.round(x.top)));
  const boite = rects[0] ?? el.getBoundingClientRect();
  // Une icône devant le texte fait partie de la valeur : la saisie, qui la montre aussi, part d'elle.
  const icone = el.querySelector('svg');
  const devant = icone && icone.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING ? icone.getBoundingClientRect() : null;
  return {
    boite: devant && devant.left < boite.left ? new DOMRect(devant.left, boite.top, boite.right - devant.left, boite.height) : boite,
    lignes: Math.max(hauts.size, 1),
    parent: n.parentElement ?? el,
  };
}

/** Ce que les zones qui défilent laissent voir autour d'un élément. */
function fenetreDe(el: HTMLElement) {
  let haut = 0;
  let bas = window.innerHeight;
  let gauche = 0;
  let droite = window.innerWidth;
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    const r = () => p!.getBoundingClientRect();
    if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) {
      haut = Math.max(haut, r().top);
      bas = Math.min(bas, r().bottom);
    }
    if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) {
      gauche = Math.max(gauche, r().left);
      droite = Math.min(droite, r().right);
    }
  }
  return { haut, bas, gauche, droite };
}

/** Une saisie refusée après que le champ s'est refermé. */
interface Reprise { saisie: InPlaceValue; refus: string }

const FOCALISABLE = 'input:not([type=hidden]):not(:disabled),textarea,select,button:not(:disabled),[contenteditable=true],[tabindex]:not([tabindex="-1"])';

function Saisie({
  label, value, kind = 'text', options = [], other = false, editor, onSave, align = 'left', suffix,
  minWidth, onDraft, repos, reprise, onReprendre, onFermer,
}: InPlaceProps & {
  repos: React.RefObject<HTMLSpanElement | null>;
  reprise: Reprise | null;
  onReprendre: (r: Reprise) => void;
  onFermer: (focus: boolean) => void;
}) {
  const [depart, setDepart] = React.useState<InPlaceValue>(() => departDe(kind, value, options));
  const [saisie, setSaisie] = React.useState<InPlaceValue>(reprise ? reprise.saisie : depart);
  const [libre, setLibre] = React.useState(false);
  const [refus, setRefus] = React.useState<string | null>(reprise?.refus ?? null);
  const [envoi, setEnvoi] = React.useState(false);
  const [listeOuverte, setListeOuverte] = React.useState(false);
  const messageId = React.useId();

  const genre: InPlaceKind = libre ? 'text' : kind;
  const inchange = kind === 'number'
    ? sameNumber(parseNumber(String(saisie ?? '')) ?? 'faux', parseNumber(String(depart ?? '')) ?? '')
    : sameValue(saisie, depart);

  /* La valeur a changé sous une saisie intacte (quelqu'un d'autre l'a corrigée) : la saisie suit. */
  const [connue, setConnue] = React.useState(value);
  const attente = React.useRef(false);
  const [ecriteAilleurs, setEcriteAilleurs] = React.useState(false);
  React.useEffect(() => { if (ecriteAilleurs) onFermer(false); }, [ecriteAilleurs, onFermer]);
  if (!sameValue(connue, value)) {
    setConnue(value);
    const neuf = departDe(kind, value, options);
    if (reprise && !envoi) {
      // Rouvert par un refus : la page retire la valeur qu'elle montrait d'avance, la saisie reste.
      setDepart(neuf);
    } else if (inchange && !envoi) {
      setDepart(neuf);
      setSaisie(neuf);
    } else if (!envoi && sameValue(neuf, saisie)) {
      // La valeur vaut désormais la saisie : elle s'est écrite par un autre geste (« Utiliser quand même »).
      setEcriteAilleurs(true);
    }
  }

  // ------------------------------------------------------------ enregistrer
  const vivant = React.useRef(true);
  const minuterie = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => {
    vivant.current = true;
    return () => { vivant.current = false; clearTimeout(minuterie.current); };
  }, []);
  /* Le champ se referme quand la page montre la valeur neuve, pour ne pas laisser relire
     l'ancienne un instant ; une page qui la montre avant la réponse du serveur le referme aussitôt. Deux secondes au plus : le serveur a pu garder la même. */
  React.useEffect(() => {
    if ((attente.current || envoi) && !sameValue(value, depart)) onFermer(true);
  }, [value, depart, envoi, onFermer]);

  const reprendre = () => {
    const c = cadre.current;
    if (c && !c.contains(document.activeElement)) c.querySelector<HTMLElement>(FOCALISABLE)?.focus({ preventScroll: true });
  };
  const refuser = (raison: string) => { setEnvoi(false); setRefus(raison || null); requestAnimationFrame(reprendre); };

  const enregistrer = () => {
    if (envoi) return;
    if (inchange && !libre) { onFermer(true); return; }
    const lu = readDraft(genre, saisie);
    if (lu.refusal) { refuser(lu.refusal); return; }
    if (incomplet) return;
    setRefus(null);
    const suite = onSave?.(lu.value);
    if (!suite || typeof suite.then !== 'function') { onFermer(true); return; }
    setEnvoi(true);
    suite.then((r) => {
      if (!vivant.current) {
        // Refermé sur une valeur que la page a retirée depuis : le champ revient avec la saisie.
        if (typeof r === 'string' && r) onReprendre({ saisie, refus: r });
        return;
      }
      // Un texte vide : rien n'est écrit et rien n'est à dire (une confirmation qu'on a fermée).
      if (typeof r === 'string') { refuser(r); return; }
      if (!sameValue(derniere.current, depart)) { onFermer(true); return; }
      attente.current = true;
      minuterie.current = setTimeout(() => onFermer(true), 2000);
    }, () => { if (vivant.current) refuser(SAVE_FAILED); });
  };
  const derniere = React.useRef(value);
  React.useLayoutEffect(() => { derniere.current = value; });

  const annuler = () => { if (!envoi) onFermer(true); };
  const changer = React.useCallback((v: InPlaceValue) => { setSaisie(v); setRefus(null); }, []);
  const suivre = React.useRef(onDraft);
  React.useLayoutEffect(() => { suivre.current = onDraft; });
  React.useEffect(() => { suivre.current?.(saisie); }, [saisie]);
  React.useEffect(() => () => suivre.current?.(null), []);

  /* Rien de lisible à enregistrer : une date vidée ou impossible, aucun choix coché. */
  const [refusDuControle, setRefusDuControle] = React.useState<string | null>(null);
  const incomplet = (genre === 'date' && !saisie) || (genre === 'multi' && Array.isArray(saisie) && saisie.length === 0);

  // ------------------------------------------------------------------ place
  const coquille = React.useRef<HTMLDivElement>(null);
  const cadre = React.useRef<HTMLDivElement>(null);
  const miroir = React.useRef<HTMLSpanElement>(null);
  const plateau = React.useRef<HTMLDivElement>(null);
  const [cote, setCote] = React.useState<'right' | 'below'>('below');
  const [sens, setSens] = React.useState<'below' | 'above'>('below');

  const placer = React.useCallback(() => {
    const r = repos.current;
    const c = coquille.current;
    const m = miroir.current;
    if (!r || !c || !m) return;
    const { boite: t, lignes, parent } = texteDe(r);
    const champ = r.closest<HTMLElement>('[data-in-place-box]')?.getBoundingClientRect() ?? null;
    const bord = c.offsetWidth - m.parentElement!.clientWidth;
    const bloc = r.getBoundingClientRect();

    // La police de la valeur, telle qu'elle est peinte : c'est ce qui rend le texte au même pixel.
    const s = getComputedStyle(parent);
    for (const p of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'fontVariantNumeric', 'fontOpticalSizing', 'fontVariationSettings'] as const) {
      if (c.style[p] !== s[p]) c.style[p] = s[p];
    }

    const mini = minWidth ?? (kind === 'number' ? 72 : kind === 'date' ? 128 : 208);
    const place = champ ? champ.right - t.left : null;
    // Les deux boutons tels qu'ils sont peints, un écart avant chacun et un après : leur taille suit les jetons.
    const larges = [...c.querySelectorAll<HTMLElement>('[data-slot=in-place-actions] button')].map((b) => b.offsetWidth);
    const boutonsLarges = larges.reduce((somme, l) => somme + l + 8, 8);
    const ou = actionsSide({ field: place, text: bloc.width, lines: lignes, kind, buttons: boutonsLarges });
    setCote(ou);
    const dedans = place === null ? Math.max(bloc.width, mini) : ou === 'right' ? Math.min(place - boutonsLarges, 480) : place;
    c.style.width = `${dedans + bord}px`;

    // Le texte de la saisie sur celui de la valeur : on mesure l'écart, on le retire.
    const miens = texteDe(m).boite;
    const dx = align === 'right' ? t.right - miens.right : t.left - miens.left;
    const dy = t.top - miens.top;
    if (dx || dy) {
      c.style.left = `${(parseFloat(c.style.left) || 0) + dx}px`;
      c.style.top = `${(parseFloat(c.style.top) || 0) + dy}px`;
    }

    const vue = fenetreDe(r);
    /* Dans un tableau, la saisie passe DEVANT la colonne de gauche restée collée : les boutons d'une
       colonne étroite débordent dessus. Elle s'efface quand on fait glisser sa valeur dessous. */
    const cellule = r.closest('td');
    c.style.zIndex = cellule ? '25' : '';
    for (const td of cellule?.parentElement?.children ?? []) {
      if (td !== cellule && getComputedStyle(td).position === 'sticky') {
        const b = td.getBoundingClientRect();
        if (b.left < bloc.left) vue.gauche = Math.max(vue.gauche, b.right);
      }
    }
    const cache = t.bottom < vue.haut || t.top > vue.bas || t.right < vue.gauche || t.left > vue.droite;
    c.style.visibility = cache ? 'hidden' : 'visible';

    const p = plateau.current;
    if (p) {
      const f = c.getBoundingClientRect();
      setSens(traySide({ top: f.top, bottom: f.bottom, tray: p.offsetHeight + 8, clipTop: vue.haut, clipBottom: vue.bas }));
      // Le plateau ne sort pas de l'écran, à droite comme à gauche.
      p.style.translate = '';
      const b = p.getBoundingClientRect();
      const trop = b.right > window.innerWidth - 8 ? window.innerWidth - 8 - b.right : b.left < 8 ? 8 - b.left : 0;
      if (trop) p.style.translate = `${trop}px 0`;
    }
  }, [repos, align, kind, minWidth]);

  React.useLayoutEffect(placer);
  React.useLayoutEffect(() => {
    const surveille = new ResizeObserver(placer);
    for (const el of [repos.current, coquille.current, plateau.current, repos.current?.closest('[data-in-place-box]')]) if (el) surveille.observe(el);
    window.addEventListener('scroll', placer, { capture: true, passive: true });
    window.addEventListener('resize', placer);
    return () => {
      surveille.disconnect();
      window.removeEventListener('scroll', placer, { capture: true });
      window.removeEventListener('resize', placer);
    };
  }, [placer, repos]);

  // ------------------------------------------------------------------ focus
  React.useEffect(() => {
    const c = cadre.current;
    if (!c) return;
    // Rouvert par un refus pendant qu'on corrige un autre champ : il ne lui prend pas le curseur.
    if (reprise && document.activeElement?.closest('[data-slot=in-place-shell]')) return;
    if (!c.contains(document.activeElement)) c.querySelector<HTMLElement>(FOCALISABLE)?.focus({ preventScroll: true });
    const el = document.activeElement;
    if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
    else if (el instanceof HTMLInputElement && kind === 'number') el.select();
  }, [libre, kind, reprise]);

  /* Échap annule, et rien d'autre : pris à la fenêtre, avant le panneau qui se refermerait avec. */
  const gestes = React.useRef({ annuler });
  React.useLayoutEffect(() => { gestes.current = { annuler }; });
  React.useEffect(() => {
    const surEchap = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !(e.target instanceof Node) || !coquille.current?.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      gestes.current.annuler();
    };
    window.addEventListener('keydown', surEchap, true);
    return () => window.removeEventListener('keydown', surEchap, true);
  }, []);

  /* Quitter le champ : sans changement il se referme, avec un changement il reste ouvert. React
     fait remonter le focus d'une liste posée ailleurs dans la page : elle compte comme dedans. */
  const appuiDedans = React.useRef(false);
  const sortie = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(sortie.current), []);
  const etat = React.useRef({ inchange, envoi });
  React.useLayoutEffect(() => { etat.current = { inchange, envoi }; });
  const surSortie = () => {
    clearTimeout(sortie.current);
    sortie.current = setTimeout(() => {
      if (appuiDedans.current || !document.hasFocus()) return;
      if (etat.current.inchange && !etat.current.envoi) onFermer(false);
    }, 0);
  };

  const listeAvant = React.useRef(false);

  // --------------------------------------------------------------- contrôles
  const boutons = (
    <>
      <Button size="sm" disabled={envoi || (incomplet && !inchange)} onClick={enregistrer}>Enregistrer</Button>
      <Button size="sm" variant="outline" disabled={envoi} onClick={annuler}>Annuler</Button>
    </>
  );
  const dansLaListe = cote === 'below' && kind !== 'multi';
  const controle: InPlaceControl = {
    frame: cadre,
    actions: dansLaListe ? (
      <div data-slot="in-place-actions" className="flex items-center gap-sm border-t border-border-soft p-sm">{boutons}</div>
    ) : null,
    onListOpen: setListeOuverte,
    onRefusal: setRefusDuControle,
    save: enregistrer,
  };

  const texte = typeof saisie === 'string' ? saisie : '';
  const message = refus ?? refusDuControle;
  const commun = {
    'aria-label': label,
    'aria-invalid': message ? true : undefined,
    'aria-describedby': message ? messageId : undefined,
    autoComplete: NO_AUTOFILL,
    readOnly: envoi,
    className: cn(
      'block w-full min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 text-text outline-none [font:inherit] [letter-spacing:inherit]',
      align === 'right' && 'text-right',
    ),
  } as const;

  let corps: React.ReactNode;
  if (editor) {
    corps = editor({ value: saisie, onValue: changer });
  } else if (genre === 'choice') {
    const { choices: menu, value: retenu } = inPlaceChoices(texte, typeof depart === 'string' ? depart : '', options);
    if (other) menu.push({ value: AUTRE, label: 'Autre, saisir une valeur…' });
    corps = (
      <Combobox
        options={menu}
        value={retenu}
        onValue={(v) => {
          if (v === AUTRE) { setLibre(true); changer(''); } else changer(v === CLEARED ? '' : v);
        }}
        ariaLabel={label}
        autoFocus
        placeholder="Rechercher"
      />
    );
  } else if (genre === 'date') {
    corps = <DateField value={texte || null} onValue={(v) => changer(v ?? '')} ariaLabel={label} autoFocus />;
  } else if (genre === 'multi') {
    corps = <Cases label={label} valeur={Array.isArray(saisie) ? saisie : []} options={options} other={other} onValeur={changer} />;
  } else if (genre === 'number') {
    const n = Number(parseNumber(texte) || 0);
    corps = (
      <span className="flex min-w-0 items-baseline">
        <input
          {...commun}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          aria-valuenow={Number.isFinite(n) ? n : 0}
          aria-valuetext={texte || 'vide'}
          value={texte}
          onChange={(e) => changer(numberKeys(e.target.value))}
          onKeyDown={(e) => {
            const pas = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
            if (!pas || parseNumber(texte) === null) return;
            e.preventDefault();
            changer(numberDraft(String(Math.round((n + pas) * 1e6) / 1e6)));
          }}
        />
        {suffix ? <span className="shrink-0 whitespace-pre text-text-muted">{`\u00a0${suffix}`}</span> : null}
      </span>
    );
  } else {
    corps = (
      <ZoneDeTexte
        {...commun}
        {...(genre === 'email' ? { inputMode: 'email' as const, autoComplete: 'email', autoCapitalize: 'none', spellCheck: false } : {})}
        value={texte}
        // Un texte court tient en une seule valeur : un saut de ligne collé devient une espace.
        onChange={(e) => changer(genre === 'long' ? e.target.value : e.target.value.replace(/\s*\n\s*/g, ' '))}
        lignes={genre === 'long' ? 3 : 1}
      />
    );
  }

  return (
    <InPlaceContext.Provider value={controle}>
      <div
        ref={coquille}
        data-slot="in-place-shell"
        style={{ left: 0, top: 0 }}
        // Au-dessus de la page, sous les en-têtes collants, qui passent devant quand on fait défiler.
        className="fixed z-[5] text-left focus-within:z-[6]" // valeur-en-dur-ok: empilement local, sous le collant (10) ; 25 dans une cellule, sous l'en-tête du tableau (30)
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onPointerDownCapture={() => {
          appuiDedans.current = true;
          setTimeout(() => { appuiDedans.current = false; }, 0);
        }}
        onMouseDown={(e) => {
          // Un appui sur le fond du cadre garde le curseur dans la saisie.
          if (!(e.target as HTMLElement).closest(`${FOCALISABLE},label`)) { e.preventDefault(); reprendre(); }
        }}
        onFocus={() => clearTimeout(sortie.current)}
        onBlur={surSortie}
        onKeyDownCapture={() => { listeAvant.current = listeOuverte; }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key !== 'Enter' || e.nativeEvent.isComposing || listeAvant.current) return;
          const cible = e.target as HTMLElement;
          if (!coquille.current?.contains(cible)) return;
          if (cible.closest('button:not([role=checkbox])')) return;
          // Un texte long garde Entrée pour aller à la ligne ; ⌘ ou Ctrl + Entrée l'enregistre.
          if (genre === 'long' && !e.metaKey && !e.ctrlKey) return;
          if (genre !== 'long' && e.shiftKey) return;
          e.preventDefault();
          enregistrer();
        }}
      >
        <div
          ref={cadre}
          data-slot="in-place-editor"
          data-invalid={message ? '' : undefined}
          className={cn(
            'relative w-full rounded-control border-(length:--arq-border-epais) bg-bg px-sm text-text',
            // Une ligne prend la hauteur d'un contrôle, quelle que soit la police de la valeur.
            'py-[max(1px,calc((var(--arq-control-sm)-2*var(--arq-border-epais)-1lh)/2))]',
            message ? 'border-danger' : 'border-primary',
          )}
        >
          <div className="relative min-h-[1lh]">
            <span ref={miroir} aria-hidden className={cn('pointer-events-none invisible absolute top-0', align === 'right' ? 'right-0' : 'left-0')}>x</span>
            {corps}
          </div>
        </div>

        {cote === 'right' ? (
          <div data-slot="in-place-actions" className="absolute top-0 left-full flex h-(--arq-control-sm) items-center gap-sm bg-bg pl-sm">
            {boutons}
          </div>
        ) : null}

        {cote === 'below' || message ? (
          <div
            ref={plateau}
            data-slot="in-place-tray"
            className={cn(
              'absolute flex w-max max-w-80 flex-col gap-sm rounded-block bg-bg p-sm shadow-pop',
              align === 'right' ? 'right-0' : 'left-0',
              sens === 'above' ? 'bottom-full mb-xs' : 'top-full mt-xs',
              // La liste du contrôle couvre cette place et porte les boutons à son pied.
              listeOuverte && dansLaListe && 'invisible',
            )}
          >
            {message ? (
              <p id={messageId} role="alert" className="text-caption text-danger">{message}</p>
            ) : null}
            {incomplet && kind === 'multi' ? (
              <p className="text-caption text-text-muted">Cochez au moins un choix.</p>
            ) : null}
            {cote === 'below' ? <div data-slot="in-place-actions" className="flex items-center gap-sm">{boutons}</div> : null}
          </div>
        ) : null}
      </div>
    </InPlaceContext.Provider>
  );
}

/** La valeur de départ telle que l'éditeur la tient : un nombre à la virgule, une date en ISO, un choix en valeur. */
function departDe(kind: InPlaceKind, value: InPlaceValue, options: readonly FieldOption[]): InPlaceValue {
  if (kind === 'multi') {
    const liste = Array.isArray(value) ? value : value ? [value] : [];
    const { known, free, marked } = splitMultipleChoice(liste, options);
    return [...known, ...(free ? [free] : marked ? ['Autre'] : [])];
  }
  if (Array.isArray(value)) return value;
  if (kind === 'number') return numberDraft(value);
  if (kind === 'date') return toISO(value ?? '') ?? '';
  if (kind === 'choice') return choiceMenu(value, options).chosen;
  return value ?? '';
}

/** Une zone de texte haute de son contenu : une ligne pour un mot, plus dès que le texte passe à la ligne. */
function ZoneDeTexte({ lignes, ...props }: React.ComponentProps<'textarea'> & { lignes: number }) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ajuster = () => {
      el.style.height = '0px';
      el.style.height = `max(${el.scrollHeight}px, ${lignes}lh)`;
    };
    ajuster();
    let largeur = el.clientWidth;
    const o = new ResizeObserver(() => {
      if (el.clientWidth === largeur) return;
      largeur = el.clientWidth;
      ajuster();
    });
    o.observe(el);
    return () => o.disconnect();
  }, [props.value, lignes]);
  return <textarea ref={ref} rows={1} {...props} />;
}

/**
 * Une case par choix, posée par-dessus la valeur (maquette retenue par Louis le 15/12/2026,
 * ticket 1246t8z9fa2). « Autre » ouvre une saisie libre : une seule valeur hors catalogue, la
 * colonne jumelle n'en porte qu'une.
 */
function Cases({ label, valeur, options, other, onValeur }: {
  label: string;
  valeur: string[];
  options: readonly FieldOption[];
  other: boolean;
  onValeur: (v: string[]) => void;
}) {
  const { known, free, marked } = splitMultipleChoice(valeur, options);
  const [autreOuvert, setAutreOuvert] = React.useState(Boolean(free) || marked);
  const [texte, setTexte] = React.useState(free);
  const rendre = (connues: string[], ouvert: boolean, t: string) =>
    onValeur([...connues, ...(ouvert ? [t.trim() || 'Autre'] : [])]);
  const ligne = 'flex cursor-pointer items-start gap-sm py-xxs';
  return (
    // valeur-en-dur-ok: au-delà de dix cases, la liste défile
    <div role="group" aria-label={label} className="flex max-h-80 flex-col overflow-y-auto">
      {options.map((o) => (
        <label key={o.value} className={ligne}>
          <Checkbox
            checked={known.includes(o.value)}
            onCheckedChange={() => rendre(known.includes(o.value) ? known.filter((x) => x !== o.value) : [...known, o.value], autreOuvert, texte)}
          />
          <span className="min-w-0 break-words">{o.label}</span>
        </label>
      ))}
      {other ? (
        <label className={ligne}>
          <Checkbox
            checked={autreOuvert}
            onCheckedChange={() => {
              // Décocher « Autre » efface la valeur libre : un texte invisible ne part pas à l'enregistrement.
              const o = !autreOuvert;
              setAutreOuvert(o);
              if (!o) setTexte('');
              rendre(known, o, '');
            }}
          />
          <span>Autre</span>
        </label>
      ) : null}
      {other && autreOuvert ? (
        <Input
          autoFocus
          aria-label={`${label}, autre`}
          value={texte}
          onChange={(e) => { setTexte(e.target.value); rendre(known, true, e.target.value); }}
          className="mt-xxs h-(--arq-control-sm)"
        />
      ) : null}
    </div>
  );
}
