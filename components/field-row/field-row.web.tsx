'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { badgeVariants } from '../badge/badge.web';
import { InfoTip } from '../info-tip/info-tip.web';
import type { IconRole } from '../../src/icons';
import { NO_AUTOFILL } from '../_lib/autofill';
import { cn } from '../_lib/cn';
import { FIELD_PAIR } from '../_lib/field-pair';
import { DateField } from '../date-field/date-field.web';
import { toISO } from '../date-field/date-field.logic';
import {
  choiceMenu,
  dateText,
  emailValide,
  splitMultipleChoice,
  valueText,
  SAVE_TEXT,
  STATUS_TEXT,
  EMPTY,
  editLabel,
  emptyText,
  type FieldKind,
  type FieldOption,
  type FieldSave,
  type FieldStatus,
} from './field-row.logic';
import { Button } from '../button/button.web';
import { Checkbox } from '../checkbox/checkbox.web';
import { Combobox, SEARCH_THRESHOLD } from '../combobox/combobox.web';
import { Input } from '../input/input.web';
import { useToast } from '../toast/toast.web';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../select/select.web';


/** Où en est l'enregistrement de la dernière correction, sur CETTE ligne. */


/**
 * L'entrée « Autre » du menu.
 *
 * Ce n'est pas une valeur qu'on écrirait — aucun jeu d'options ne la porte —
 * mais un marqueur : la choisir fait passer l'éditeur du menu à la saisie libre.
 */
const OTHER = '__autre__';

/*
  L'entrée « Choisir » vaut la chaîne vide, et Radix la refuse sur une entrée
  de menu : elle lui sert à dire « rien de retenu ». Une sentinelle donc, que
  `prendre` retraduit — le service ne voit rien changer.
*/
const EMPTY_CHOICE = '__vide__';

export interface FieldRowProps {
  /**
   * « lecture » (défaut) : la valeur se lit, et se corrige d'un clic quand `onSave` est là.
   * Pour le champ OUVERT d'un panneau de création ou de modification, `mode="input"`
   * (voir `FieldRowInputProps`).
   */
  mode?: 'read';
  label: string;
  value: string | string[] | null;
  /**
   * Ce que la ligne MONTRE, quand ce n'est pas ce qu'on édite : « 3 000,00 € »
   * pour une valeur `3000`. `value` reste la valeur brute, que l'éditeur reçoit ;
   * sans cette séparation, un montant mis en forme remplissait un champ
   * numérique d'une chaîne qu'il refuse, et l'éditeur s'ouvrait VIDE (manque 2
   * du web, 01/09/2026). Ignoré quand la valeur est vide : l'absence se dit
   * pareil partout.
   */
  display?: string;
  kind?: FieldKind;
  options?: readonly FieldOption[];
  onSave?: (value: string | string[]) => void;
  /**
   * La teinte de la VALEUR, quand elle dit un état (« Conforme », « À vérifier ») :
   * elle se lit alors en pastille, et reste cliquable pour se corriger (Thomas,
   * 04/11/2026). Ignorée quand la valeur est vide. À ne pas confondre avec
   * `status`, qui juge le champ (renseigné, manquant), pas ce qu'il contient.
   */
  tone?: 'success' | 'warning' | 'danger';
  status?: FieldStatus;
  /**
   * Le retour d'enregistrement, à côté de la valeur. Il appartient à la ligne :
   * un bandeau en bas d'écran ne dirait pas QUEL champ a échoué.
   */
  save?: FieldSave;
  /**
   * L'AIDE du champ, en bulle sur une petite icône à droite du libellé (Louis, 13/12/2026,
   * ticket 1246t8z94wh) : au survol, au focus clavier, au clic ou au toucher. C'est la place
   * de toute explication — « Proposée en journée au secteur… ». Jamais une phrase grise sous
   * le champ : sous lui ne restent que le refus (`error`) et un ÉTAT (`hint`).
   */
  info?: React.ReactNode;
  /** Provenance de la valeur, affichée en infobulle (ex. « Relevé du 12/03 »). */
  origin?: string;
  /**
   * Les photos qui justifient la valeur — la plaque où elle a été lue.
   * Sert au libellé du bouton ; l'ouverture appartient à l'appelant.
   */
  photos?: readonly { name: string }[];
  onViewPhotos?: () => void;
  /**
   * Le menu accepte-t-il une valeur hors liste ? Ajoute « Autre, saisir une
   * valeur… » en pied de menu, qui bascule en saisie libre.
   */
  other?: boolean;
  /**
   * L'éditeur de CE champ, à la place de celui de son `kind` : un choix qui se tape et
   * s'enrichit (`SearchPicker` et sa ligne « + Nouveau … »). Rendu ouvert au clic sur la
   * valeur ; « Annuler » et Échap restent ceux de la ligne (ticket 1246t8z8rm5).
   */
  editor?: (onSave: (value: string | string[]) => void) => React.ReactNode;
  /**
   * Rouvrir l'éditeur depuis l'extérieur — la valeur dont ce champ dépend vient
   * de changer, et celle-ci est périmée. Passer un nombre différent à chaque
   * demande : c'est le CHANGEMENT qui ouvre, pas la valeur.
   */
  requestOpen?: number;
  /**
   * Les schémas qui expliquent COMMENT la mesure se prend — pas où elle a été
   * lue. Distincts des photos : sur site ils servent à mesurer, au bureau ils
   * expliquent une valeur déjà relevée.
   */
  schematics?: readonly { name: string }[];
  onViewSchematics?: () => void;
  /**
   * UNE action propre à cette ligne-là, à côté des photos et des schémas.
   *
   * Photos et schémas sont deux affordances NOMMÉES parce qu'elles reviennent
   * partout et veulent dire la même chose partout. Celle-ci est le cas
   * particulier : « Calculer » sur la course d'une gaine, que rien d'autre ne
   * porte. Une seule, et l'appelant dit le rôle d'icône et le mot — le système
   * ne prétend pas connaître d'avance ce que l'écran sait faire.
   */
  action?: {
    role: IconRole;
    label: string;
    onClick: () => void;
    /** Le mot affiché, quand le libellé complet est trop long pour la ligne —
     *  « Calculer » pour « Calculer la course ». Par défaut, le libellé. */
    word?: string;
  };
  /**
   * Désigne la ligne : la recherche vient d'y emmener. Elle défile sous les
   * yeux une fois, puis le repère s'efface.
   */
  landmark?: boolean;
  readOnly?: boolean;
  /**
   * POURQUOI CETTE PERSONNE NE CORRIGE PAS CETTE VALEUR (Louis, 30/12/2026, ticket 1246t8zbzhe :
   * « les trucs modifiables et qui deviennent non modifiables, faut enlever les pointillés […] quand
   * tu cliques sur un champ qui doit être modifiable et qui peut pas être modifiable, là l'alerte
   * doit apparaître »). La valeur se lit en texte simple, et un clic (ou Entrée) dit la phrase en bas
   * de l'écran. Pour une valeur qu'un AUTRE corrigerait ; une valeur calculée n'a rien à refuser.
   * Passée à côté d'`onSave`, elle l'emporte ; absente, la ligne se corrige.
   */
  refusal?: string;
  /**
   * La valeur est UN AUTRE OBJET (le client d'un immeuble, l'immeuble d'un équipement) :
   * elle se peint en bleu et un clic l'OUVRE, elle se corrige sur sa fiche (règle 4).
   * `href` en fait un vrai lien (clic du milieu, nouvel onglet) ; `onOpen`, s'il est là,
   * remplace la navigation du clic simple (le routeur de l'application). Exclut `onSave` :
   * une valeur qui mène ailleurs ne se corrige pas sur place.
   */
  href?: string;
  onOpen?: () => void;
  className?: string;
}

/**
 * L'état « saisie » (Louis, 09/12/2026, ticket 1246t8z8h34) : le champ est OUVERT, et
 * c'est `children` — `Input`, `Select`, `Combobox`, `DateField`, `Textarea`, un sélecteur
 * de l'application. Même grille que la lecture : libellé gris à gauche sur 190 px (un tiers de
 * la ligne dans un panneau), le champ à droite ; sous 640 px, le libellé passe au-dessus. Un panneau qui CRÉE ou
 * MODIFIE plusieurs champs d'un coup le prend pour chaque ligne : on y remplit, on ne
 * corrige pas.
 */
export interface FieldRowInputProps {
  mode: 'input';
  label: React.ReactNode;
  /** L'`id` du champ : le libellé devient son `<label>`, et un clic dessus y met le curseur. */
  htmlFor?: string;
  /** Un astérisque rouge après le libellé. Le refus, lui, se dit dans `error`. */
  required?: boolean;
  /**
   * L'AIDE du champ, en bulle sur une petite icône à droite du libellé (Louis, 13/12/2026,
   * ticket 1246t8z94wh) : au survol, au focus clavier, au clic ou au toucher. C'est la place
   * de toute explication — « Proposée en journée au secteur… ». Jamais une phrase grise sous
   * le champ : sous lui ne restent que le refus (`error`) et un ÉTAT (`hint`).
   */
  info?: React.ReactNode;
  /**
   * Un ÉTAT sous le champ, en gris (12 px) : ce que la saisie a produit et qui change
   * (« Préavis plus court que les 3 mois du contrat »). JAMAIS une explication, qui va
   * dans `info` : le garde de l'application (`npm run aides`) refuse un `hint` qui n'est
   * pas déclaré comme un état.
   */
  hint?: React.ReactNode;
  /** Le refus sur ce champ, sous lui, en rouge : « Nom : obligatoire. » */
  error?: React.ReactNode;
  /** L'`id` posé sur le message d'erreur, que le champ cite dans `aria-describedby`. */
  errorId?: string;
  /** L'`id` posé sur la précision (ou sur le texte de l'aide, avec `info`), idem. */
  hintId?: string;
  children: React.ReactNode;
  className?: string;
}

/*
  La grille commune aux deux états, et la seule : 190 px de libellé au-delà de 640 px,
  le libellé au-dessus en deçà. Écrite une fois pour que la lecture et la saisie ne
  puissent pas diverger d'un pixel.

  DANS UN PANNEAU, un tiers au libellé et deux tiers au champ (Louis, 09/12/2026 : les
  panneaux de création « laissent une place trop importante au label et pas assez au
  champ […] 2 tiers, 1 tiers »). 190 px y prenaient la moitié de la ligne. C'est
  `SheetContent` qui pose `--arq-field-cols`, si bien que tous les panneaux suivent d'un
  coup ; ailleurs la variable est absente et la grille garde ses 190 px. Un libellé long
  passe à la ligne (`break-words`), il ne se coupe pas.
*/
const GRILLE =
  'grid grid-cols-1 items-start gap-xxs text-description sm:grid-cols-[var(--arq-field-cols,190px_minmax(0,1fr))] sm:gap-md';

/**
 * Une ligne de champ OUVERT. Le libellé se centre sur la hauteur d'un contrôle (28 px)
 * plutôt que sur la ligne entière : sous une zone de texte de six lignes, il reste en face
 * de la première.
 */
function InputRow({ label, htmlFor, required, info, hint, error, errorId, hintId, children, className }: FieldRowInputProps) {
  const Libelle = htmlFor ? 'label' : 'span';
  return (
    <div data-slot="field-row" data-mode="input" data-required={required ? '' : undefined} className={cn(GRILLE, 'py-xs', className)}>
      {/* L'étoile vit À CÔTÉ du libellé, pas dedans : dedans, elle entrait dans le nom du
          champ (« Nom * »), et un champ ne se retrouvait plus par son libellé exact. */}
      <div className={cn('flex min-w-0 items-center gap-xs break-words sm:min-h-(--arq-control-sm)', FIELD_PAIR.label)}>
        <span className="min-w-0">
          <Libelle {...(htmlFor ? { htmlFor } : {})}>{label}</Libelle>
          {required ? <span className="text-danger" aria-hidden> *</span> : null}
        </span>
        {/* HORS du `<label>` : un clic sur l'icône ouvre la bulle, il ne met pas le curseur dans le champ. */}
        {info ? <InfoTip label={label} describedById={hint ? undefined : hintId}>{info}</InfoTip> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-xs">
        {children}
        {error ? (
          <span id={errorId} role="alert" className="text-caption text-on-danger-bg">{error}</span>
        ) : null}
        {hint ? <span id={hintId} className="text-caption text-text-muted">{hint}</span> : null}
      </div>
    </div>
  );
}

/**
 * Ce qu'une ligne pose à côté de sa valeur — et il y en a DEUX SORTES.
 *
 * Une RÉFÉRENCE — la photo où la valeur a été lue, le schéma qui explique la
 * mesure — reste une icône nue : rien à l'écran tant qu'on ne la cherche pas,
 * sans quoi une rubrique de cent lignes serait constellée de pictos.
 *
 * Une ACTION porte son mot. Sans lui elle ne se trouve pas : « Calculer » posé
 * en icône grise de quatorze pixels à côté d'une valeur est passé inaperçu de
 * celui qui l'avait demandé la veille (14/09/2026). On ne cherche pas ce dont
 * on ignore l'existence — une référence répond à une question qu'on se pose,
 * une action doit s'annoncer.
 */
function RowButton({
  role,
  label,
  onClick,
  word,
}: {
  role: IconRole;
  label: string;
  onClick: () => void;
  /** Le mot à montrer. Absent : l'icône seule, pour les références. */
  word?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-xl shrink-0 items-center justify-center rounded-control',
        'outline-none focus-ring',
        word
          ? 'gap-xxs border border-border bg-bg px-xs text-caption font-semibold text-primary hover:bg-bg-muted'
          : 'w-xl text-text-subtle hover:bg-bg-muted hover:text-text-muted',
      )}
    >
      <Icon role={role} size="xs" />
      {word ? <span>{word}</span> : null}
    </button>
  );
}

// Les mots viennent de la logique partagée, les classes restent ici : le
// vocabulaire converge entre web et mobile, l'habillage non.
// La pastille d'un état est le `Badge`, et rien d'autre (« une seule forme de pastille », Louis,
// 12/11/2026) : la valeur en dessinait une à elle, sans bordure et en gras (Louis, 17/12/2026).
const TONE_BADGE = { success: 'success', warning: 'warning', danger: 'destructive' } as const;

const STATUS_CLASS: Record<FieldStatus, string> = {
  filled: 'bg-success-bg text-on-success-bg',
  missing: 'bg-danger-bg text-on-danger-bg',
  to_check: 'bg-warning-bg text-on-warning-bg',
};

// Formulations reprises telles quelles du module actuel (index.html:4671) : le
// wording de la fiche ne change pas parce qu'on la réécrit.
const SAVE_CLASS: Record<FieldSave, string> = {
  saving: 'text-text-muted',
  ok: 'text-success',
  error: 'text-danger',
};



/*
  Le texte de la ligne en lecture.

  `kind` n'entre en jeu que pour les dates, et c'est délibéré : elles sont le
  seul genre dont la valeur STOCKÉE n'est pas la valeur LISIBLE. `2026-09-12`
  s'affiche « 12/09/2026 ». Les quatre autres genres passent par le chemin
  qu'ils ont toujours pris, à la ligne près.
*/
function afficher(value: string | string[] | null, kind: FieldKind): string {
  if (kind === 'date') return dateText(value);
  if (Array.isArray(value)) return value.length ? value.join(', ') : EMPTY;
  return value && value.trim() !== '' ? value : EMPTY;
}

export function FieldRow(props: FieldRowInputProps): React.JSX.Element;
export function FieldRow(props: FieldRowProps): React.JSX.Element;
export function FieldRow(props: FieldRowProps | FieldRowInputProps): React.JSX.Element {
  return props.mode === 'input' ? <InputRow {...props} /> : <ReadRow {...props} />;
}

function ReadRow({
  label,
  value,
  display,
  kind = 'text',
  options = [],
  onSave,
  status,
  tone,
  save,
  origin,
  info,
  photos,
  onViewPhotos,
  schematics,
  onViewSchematics,
  action,
  other = false,
  editor,
  requestOpen,
  landmark = false,
  readOnly = false,
  refusal,
  href,
  onOpen,
  className,
}: FieldRowProps) {
  const [enSaisie, setEnSaisie] = React.useState(false);
  const lien = Boolean(href || onOpen);
  const corrigible = Boolean(onSave) && !readOnly && !lien;
  const editable = corrigible && !refusal;
  const refuse = Boolean(refusal) && !readOnly && !lien;
  const { announce } = useToast();

  /*
    Une demande d'ouverture venue de l'extérieur. Ajustée pendant le rendu et
    non dans un effet : l'effet dessinerait d'abord la ligne fermée, et l'éditeur
    apparaîtrait après coup — sur un champ qu'on vient de désigner, ce clignement
    se voit.
  */
  const [derniereDemande, setDerniereDemande] = React.useState(requestOpen);
  if (requestOpen !== derniereDemande) {
    setDerniereDemande(requestOpen);
    if (requestOpen !== undefined && editable) setEnSaisie(true);
  }
  const isEmpty = value === null || value === '' || (Array.isArray(value) && value.length === 0);
  const plusieurs = !display && Array.isArray(value) && value.length > 0 && kind !== 'date';

  /*
    Amener la ligne sous les yeux — UNE fois. Sans ça, la recherche change
    d'écran, allume son repère, et le repère s'éteint hors de l'écran : sur une
    rubrique de cent lignes, la recherche a l'air de n'avoir rien fait.

    Une seule fois, parce que le `ref` est rappelé à chaque rendu : redéfiler à
    chaque frappe empêcherait de bouger la page à la main.
  */
  const deja = React.useRef(false);
  const amener = React.useCallback((el: HTMLDivElement | null) => {
    if (!el || deja.current) return;
    deja.current = true;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);
  React.useEffect(() => {
    if (!landmark) deja.current = false;
  }, [landmark]);

  const ouvrir = () => {
    if (refuse) { announce(refusal!, { tone: 'error' }); return; }
    if (editable) setEnSaisie(true);
  };
  const valider = (value: string | string[]) => {
    onSave?.(value);
    setEnSaisie(false);
  };

  /* L'éditeur refermé (Entrée, Échap, un choix), le focus revient sur la valeur : sans quoi il
     tombait sur la page avec l'éditeur démonté. Un clic ailleurs, qui a déjà posé le focus, le garde. */
  const valeur = React.useRef<HTMLElement>(null);
  const etaitEnSaisie = React.useRef(false);
  React.useEffect(() => {
    if (enSaisie) { etaitEnSaisie.current = true; return; }
    if (!etaitEnSaisie.current) return;
    etaitEnSaisie.current = false;
    const actif = document.activeElement;
    if (!actif || actif === document.body) valeur.current?.focus();
  }, [enSaisie]);

  const editeur = !enSaisie ? null : editor ? (
    <div className="flex flex-wrap items-center gap-sm" onKeyDown={(e) => e.key === 'Escape' && setEnSaisie(false)}>
      {/* On y tape un nom : trop étroit, « Annuler » passe dessous plutôt que de le couper. */}
      <div className="min-w-40 flex-1">{editor(valider)}</div>
      <Button variant="outline" size="sm" onClick={() => setEnSaisie(false)}>
        Annuler
      </Button>
    </div>
  ) : (
    <Editor
      kind={kind}
      label={label}
      value={value}
      options={options}
      other={other}
      onValider={valider}
      onAnnuler={() => setEnSaisie(false)}
    />
  );

  return (
    <div
      data-slot="field-row"
      /* Une ligne sans valeur se dit (`data-empty`) : une fiche qui masque ses vides la cache. */
      data-empty={isEmpty ? '' : undefined}
      ref={landmark ? amener : undefined}
      className={cn(
        /*
          **Le libellé prend 190 px, sauf sur un téléphone, où il passe AU-DESSUS
          de la valeur.** Sous 640 px, une carte de fiche ne fait plus que
          300 px utiles : en deux colonnes, la valeur se coupait en deux lignes
          étroites (« Les Allées du / Maine B », audit A1-09). Empilés, libellé
          et valeur ont toute la largeur, comme dans les réglages d'iOS.
        */
        // La ligne de 32 px de la colonne d'informations (`FIELD_PAIR.row`, Louis, 14/11/2026).
        GRILLE, FIELD_PAIR.row,
        /*
          Le filet, et le `last:` qui le retire en bas de la pile.

          **`last:` désigne le dernier enfant du DOM**, donc le bas de la colonne
          DROITE dans une grille à deux colonnes : le bas de la gauche garde son
          filet et se lit comme un champ manquant. Le composant ne peut pas le
          deviner, le nombre de colonnes est une décision de l'écran — c'est à la
          grille de poser `[&>*:nth-last-child(-n+2)]:border-b-0`. Dit dans la
          fiche, section « `FieldRow` suppose une pile ».
        */
        'border-b border-border-soft last:border-b-0',
        // Marges négatives compensées : le fond du repère doit déborder de la
        // colonne, sinon il s'arrête au ras du libellé et se lit comme un défaut.
        landmark && '-mx-sm animate-repere rounded-control px-sm',
        className,
      )}
    >
      <span
        className={cn(
          // Libellé et valeur à l'échelle de la colonne d'informations, 13 px (`FIELD_PAIR`, Louis, 14/11/2026).
          // Le i reste À DROITE du libellé : c'est le libellé qui passe à la ligne, jamais le i seul
          // dessous (Louis, 14/12/2026).
          'flex min-w-0 items-start gap-xs', FIELD_PAIR.label,
          landmark && 'animate-repere-libelle underline decoration-transparent decoration-2 underline-offset-4',
        )}
      >
        <span className="min-w-0 break-words">{label}</span>
        {/* Centré sur la PREMIÈRE ligne du libellé : une boîte de la hauteur d'une ligne. */}
        {info ? <span className="flex h-[1lh] shrink-0 items-center"><InfoTip label={label}>{info}</InfoTip></span> : null}
      </span>

      {/* `relative` : l'éditeur d'un choix multiple se pose PAR-DESSUS la valeur, sans pousser
          la rubrique (maquette retenue par Louis le 15/12/2026, ticket 1246t8z9fa2). */}
      <div className="relative min-w-0">
        {kind === 'multi' ? editeur : null}
        {editeur && kind !== 'multi' ? editeur : (
          <div className="flex flex-wrap items-center gap-sm">
            {lien && !isEmpty ? (
              /* UN AUTRE OBJET : en bleu, un clic l'ouvre (Louis, 09/12/2026). Le pointillé dit
                 « ceci se corrige ici », le bleu « ceci s'ouvre ailleurs », le texte simple
                 « ceci se lit » : trois aspects, trois gestes. */
              <a
                href={href ?? '#'}
                title={origin}
                onClick={(e) => {
                  if (!onOpen) return;
                  // Le clic du milieu et ⌘-clic gardent leur nouvel onglet.
                  if (href && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) return;
                  e.preventDefault();
                  onOpen();
                }}
                className="min-w-0 break-words text-description text-primary outline-none hover:underline focus-ring rounded-control"
              >
                {display ?? (Array.isArray(value) ? value.join(', ') : value)}
              </a>
            ) : (
            <span
              ref={valeur}
              role={editable || refuse ? 'button' : undefined}
              tabIndex={editable || refuse ? 0 : undefined}
              aria-disabled={refuse || undefined}
              data-refused={refuse ? '' : undefined}
              // Le champ, sa valeur et le geste : « Numéro de série : 4521-B, modifier ».
              aria-label={editable ? editLabel(label, display && typeof display === 'string' ? display : isEmpty ? '' : afficher(value, kind)) : refuse ? `${label} : ${display && !isEmpty ? display : afficher(value, kind)}` : undefined}
              title={origin ?? (refuse ? refusal : undefined)}
              onClick={ouvrir}
              onKeyDown={(e) => {
                if (!editable && !refuse) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  ouvrir();
                }
              }}
              className={cn(
                'min-w-0 text-description break-words',
                // Le soulignement pointillé est LE signal « cette valeur se
                // corrige d'un clic ». Sans lui, rien ne distingue une donnée
                // modifiable d'une donnée figée. Il pâlit avec la valeur quand
                // le champ est vide, pour ne pas attirer l'œil sur un manque.
                // Le pointillé ne grandit pas la ligne (`-mb-xxs` rend son trait et son retrait) : une ligne corrigible
                // fait 32 px comme une ligne figée, et comme celles de la colonne d'informations (14/11/2026).
                editable && 'cursor-text border-b border-dashed pb-px -mb-xxs outline-none focus-ring',
                // Refusée à cette personne : du texte simple, sans pointillé ; le clic dit pourquoi.
                refuse && 'cursor-not-allowed rounded-control outline-none focus-ring',
                // Plusieurs valeurs : une sous l'autre, et UN pointillé sous le bloc, puisque le clic
                // ouvre tout le champ et non une valeur.
                plusieurs && 'inline-flex flex-col items-start',
                isEmpty
                  ? 'text-text-muted border-border'
                  : 'text-text border-text-subtle',
                // Une valeur d'état en pastille : la pastille dit le clic, le pointillé s'efface.
                tone && !isEmpty && cn(badgeVariants({ variant: TONE_BADGE[tone] }), 'mb-0 border-solid pb-0'),
              )}
            >
              {display && !isEmpty ? display
                // Plusieurs valeurs : une par ligne, en texte, comme toute valeur (Louis, 15/12/2026,
                // ticket 1246t8z9fa2 : les pastilles de couleur étaient « affreuses »). La virgule reste
                // exclue (Louis, 26/11/2026 : « des éléments séparés par une virgule dans un seul texte,
                // c'est illisible ») : un libellé qui porte lui-même une virgule ne se confond pas avec
                // son voisin.
                : plusieurs
                  ? (value as string[]).map((v) => <span key={v}>{v}</span>)
                  : isEmpty ? emptyText(editable) : afficher(value, kind)}
            </span>
            )}
            {onViewPhotos && photos && photos.length > 0 ? (
              // Discret par construction : rien à l'écran tant qu'on ne le
              // cherche pas. La photo explique la valeur, elle ne la remplace
              // pas — l'imposer encombrerait une rubrique de cent lignes.
              <RowButton
                role="photo"
                label={photosLabel(photos)}
                onClick={onViewPhotos}
              />
            ) : null}
            {onViewSchematics && schematics && schematics.length > 0 ? (
              <RowButton
                role="measure"
                label={schematicsLabel(schematics)}
                onClick={onViewSchematics}
              />
            ) : null}
            {action ? (
              <RowButton
                role={action.role}
                label={action.label}
                onClick={action.onClick}
                word={action.word ?? action.label}
              />
            ) : null}
            {status ? (
              <span
                className={cn(
                  'shrink-0 rounded-control px-xs py-xxs text-caption font-semibold',
                  STATUS_CLASS[status],
                )}
              >
                {STATUS_TEXT[status]}
              </span>
            ) : null}
            {save ? (
              // `status` et non `alert` : l'échec est déjà visible — la valeur
              // d'avant est revenue sous les yeux de l'utilisateur. Interrompre
              // le lecteur d'écran une deuxième fois n'apporterait rien.
              <span
                role="status"
                className={cn(
                  'shrink-0 text-caption font-bold',
                  SAVE_CLASS[save],
                )}
              >
                {SAVE_TEXT[save]}
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

/** « Photo source : Plaque de charge », ou « 3 photos sources · A · B · C ». */
function photosLabel(photos: readonly { name: string }[]): string {
  if (photos.length === 1) return `Photo source : ${photos[0].name}`;
  return `${photos.length} photos sources · ${photos.map((p) => p.name).join(' · ')}`;
}

/** « Schéma de mesure : MA2LV », ou « 3 schémas de mesure · A · B · C ». */
function schematicsLabel(schematics: readonly { name: string }[]): string {
  if (schematics.length === 1) return `Schéma de mesure : ${schematics[0].name}`;
  return `${schematics.length} schémas de mesure · ${schematics.map((p) => p.name).join(' · ')}`;
}

// ------------------------------------------------------------------ éditeurs

interface EditorProps {
  kind: FieldKind;
  label: string;
  value: string | string[] | null;
  options: readonly FieldOption[];
  other?: boolean;
  onValider: (v: string | string[]) => void;
  onAnnuler: () => void;
}

function Editor({ kind, label, value, options, other, onValider, onAnnuler }: EditorProps) {
  // « Autre » bascule le menu en saisie libre, sans refermer la ligne.
  const [free, setLibre] = React.useState(false);
  if (kind === 'multi') {
    return (
      <MultiEditor
        label={label}
        value={Array.isArray(value) ? value : []}
        options={options}
        other={other}
        onValider={onValider}
        onAnnuler={onAnnuler}
      />
    );
  }

  if (kind === 'choice' && !free) {
    const { choices, chosen } = choiceMenu(value, options);
    if (other) choices.push({ value: OTHER, label: 'Autre, saisir une valeur…' });

    /* Choisir la valeur, ou l'ouvrir en saisie libre. Le même geste pour les
       deux menus, qui ne diffèrent que par la façon de trouver l'entrée. */
    const prendre = (brut: string) => {
      const v = brut === EMPTY_CHOICE ? '' : brut;
      if (v === OTHER) {
        setLibre(true);
        return;
      }
      /* Reprendre la valeur déjà retenue ferme sans écrire : c'est ce que le
         geste veut dire. Réenregistrer à l'identique coûterait un aller-retour
         et daterait la fiche d'une correction qui n'en est pas une. */
      if (v === chosen) onAnnuler();
      else onValider(v);
    };

    return (
      <div
        className="flex flex-wrap items-center gap-sm"
        onKeyDown={(e) => e.key === 'Escape' && onAnnuler()}
      >
        {choices.length > SEARCH_THRESHOLD ? (
          /* Trois cent soixante-seize modèles de machine : sans champ de
             recherche, la bonne valeur est introuvable autrement qu'en la
             sachant déjà — et il faudrait la faire défiler pour la retrouver. */
          <div className="min-w-0 flex-1">
            <Combobox
              options={choices.map((o) => ({ value: o.value, label: o.label }))}
              value={chosen}
              onValue={prendre}
              ariaLabel={label}
              autoFocus
              placeholder="Rechercher"
              className="h-(--arq-control-sm) border-(length:--arq-border-epais) border-primary"
            />
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <Select value={chosen} onValueChange={prendre}>
              <SelectTrigger
                autoFocus
                aria-label={label}
                className="h-(--arq-control-sm) w-full border-(length:--arq-border-epais) border-primary"
              >
                <SelectValue placeholder="Choisir" />
              </SelectTrigger>
              <SelectContent>
                {choices.map((o) => (
                  <SelectItem key={o.value} value={o.value || EMPTY_CHOICE}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <Button variant="outline" size="sm" onClick={onAnnuler}>
          Annuler
        </Button>
      </div>
    );
  }

  if (kind === 'date') {
    return <DateEditor label={label} value={value} onValider={onValider} onAnnuler={onAnnuler} />;
  }

  if (kind === 'email') {
    return <EmailEditor label={label} value={value} onValider={onValider} onAnnuler={onAnnuler} />;
  }

  return (
    <input
      autoFocus
      aria-label={label}
      type={kind === 'number' ? 'number' : 'text'}
      // Sans consigne, Chrome devinait une carte bancaire sur « Numéro de série ».
      autoComplete={NO_AUTOFILL}
      defaultValue={typeof value === 'string' ? value : ''}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onValider(e.currentTarget.value);
        if (e.key === 'Escape') onAnnuler();
      }}
      // Valider à la perte de focus : le réflexe est de cliquer ailleurs, pas
      // d'appuyer sur Entrée. Sans ça, la saisie est silencieusement perdue.
      onBlur={(e) => onValider(e.currentTarget.value)}
      className="h-(--arq-control-sm) w-full rounded-control border-(length:--arq-border-epais) border-primary px-sm text-caption text-text outline-none"
    />
  );
}

/**
 * L'éditeur d'une adresse : le clavier d'adresse sur un téléphone, ni
 * correcteur ni majuscule, et la faute de frappe dite AVANT l'aller-retour.
 * Une adresse mal formée n'est pas envoyée : la ligne reste ouverte et le dit,
 * plutôt que d'attendre le refus du serveur.
 */
function EmailEditor({ label, value, onValider, onAnnuler }: Pick<EditorProps, 'label' | 'value' | 'onValider' | 'onAnnuler'>) {
  const [enFaute, setEnFaute] = React.useState(false);
  const champ = React.useRef<HTMLInputElement>(null);
  // Entrée garde la main dans le champ ; la perte de focus le laisse ouvert sans le reprendre.
  const valider = (v: string, reprendre = false) => {
    if (!emailValide(v)) {
      setEnFaute(true);
      if (reprendre) champ.current?.focus();
      return;
    }
    onValider(v.trim());
  };
  const idMessage = React.useId();
  return (
    <div className="flex w-full flex-col gap-xs">
      <input
        ref={champ}
        autoFocus
        aria-label={label}
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={enFaute || undefined}
        aria-describedby={enFaute ? idMessage : undefined}
        defaultValue={typeof value === 'string' ? value : ''}
        onChange={() => enFaute && setEnFaute(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') valider(e.currentTarget.value, true);
          if (e.key === 'Escape') onAnnuler();
        }}
        onBlur={(e) => valider(e.currentTarget.value)}
        className={cn(
          'h-(--arq-control-sm) w-full rounded-control border-(length:--arq-border-epais) px-sm text-caption text-text outline-none',
          enFaute ? 'border-danger' : 'border-primary',
        )}
      />
      {enFaute ? (
        <p id={idMessage} role="alert" className="text-caption text-danger">
          Cette adresse email est mal formée.
        </p>
      ) : null}
    </div>
  );
}

function MultiEditor({
  label,
  value,
  options,
  other,
  onValider,
  onAnnuler,
}: {
  label: string;
  value: string[];
  options: readonly FieldOption[];
  /** Le jeu porte « Autre » : une valeur saisie s'ajoute aux cases cochées. */
  other?: boolean;
  onValider: (v: string[]) => void;
  onAnnuler: () => void;
}) {
  /*
    UNE VALEUR SAISIE, À CÔTÉ DES CASES.

    Un jeu d'options ouvert porte « Autre » : le relevé coche l'option et écrit
    le texte dans une colonne jumelle. Sur un choix MULTIPLE, ce texte revient
    mêlé aux valeurs connues — et les pastilles ne montrant que le catalogue, il
    était invisible ici, donc perdu au premier enregistrement.

    On le sort donc de la liste pour le mettre dans sa propre saisie, et on le
    remet dedans en enregistrant. Une seule valeur libre : la colonne jumelle
    n'en porte qu'une, et le service refuse au-delà.
  */
  const initial = splitMultipleChoice(value, options);
  const [chosen, setChosen] = React.useState<string[]>(initial.known);
  const [otherText, setOtherText] = React.useState(initial.free);
  const [inputOpen, setInputOpen] = React.useState(
    Boolean(initial.free) || initial.marked,
  );

  const toggle = (v: string) =>
    setChosen((current) =>
      current.includes(v) ? current.filter((x) => x !== v) : [...current, v],
    );

  /* Ce qui part : les cases cochées, puis la valeur libre. L'ordre n'a pas
     d'importance pour Bubble, qui range selon son jeu d'options ; il en a pour
     la relecture, où l'on veut retrouver le catalogue avant l'exception. */
  const retained = () => {
    if (otherText.trim()) return [...chosen, otherText.trim()];
    /* La pastille cochée sans texte : on REMET le mot tel qu'il était stocké,
       plutôt que de l'effacer au passage. Le relevé l'a écrit, et la valeur
       saisie vit dans sa propre colonne — que la fiche montre à côté. */
    return initial.marked && inputOpen ? [...chosen, 'Autre'] : chosen;
  };

  /* Une case par choix, posée PAR-DESSUS la valeur, sa première case sur la ligne du libellé
     (maquette retenue par Louis le 15/12/2026, ticket 1246t8z9fa2). Les boutons bascule d'avant,
     bleu plein ou gris, ne se lisaient pas comme un choix ; la case est le geste du formulaire
     multiple, et celui du panneau « Modifier ». */
  const caseClass = 'flex items-start gap-sm py-xxs text-description text-text cursor-pointer';
  return (
    <div
      role="group"
      aria-label={label}
      onKeyDown={(e) => e.key === 'Escape' && onAnnuler()}
      // valeur-en-dur-ok: empilement local, au-dessus de la ligne qu'il recouvre
      className="absolute -top-sm -left-sm -right-sm z-10 rounded-control border-(length:--arq-border-epais) border-primary bg-bg p-sm shadow-pop"
    >
      <div className="flex flex-col">
        {options.map((o) => (
          <label key={o.value} className={caseClass}>
            <Checkbox
              checked={chosen.includes(o.value)}
              onCheckedChange={() => toggle(o.value)}
              autoFocus={o === options[0]}
            />
            <span className="min-w-0 break-words">{o.label}</span>
          </label>
        ))}
        {other ? (
          <label className={caseClass}>
            <Checkbox
              checked={inputOpen}
              onCheckedChange={() => {
                /* Décocher « Autre » EFFACE la valeur libre : laisser un texte invisible partir à
                   l'enregistrement serait pire que de le perdre sous les yeux. */
                if (inputOpen) setOtherText('');
                setInputOpen((o) => !o);
              }}
            />
            <span>Autre</span>
          </label>
        ) : null}
      </div>
      {other && inputOpen ? (
        <Input
          autoFocus
          aria-label={`${label}, autre`}
          value={otherText}
          onChange={(e) => setOtherText(e.target.value)}
          className="mt-xxs h-(--arq-control-sm)"
        />
      ) : null}
      <div className="mt-sm flex flex-wrap items-center gap-sm">
        {/* Rien de coché : le service refuse une valeur vide (la consolidation la repeuplerait au
            calcul suivant), donc on n'offre pas d'enregistrer. */}
        <Button size="sm" disabled={retained().length === 0} onClick={() => onValider(retained())}>
          Enregistrer
        </Button>
        <Button variant="outline" size="sm" onClick={onAnnuler}>
          Annuler
        </Button>
        {retained().length === 0 ? (
          <span className="text-caption text-text-muted">Cochez au moins un choix.</span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * L'éditeur d'une date : un `DateField`, et deux boutons.
 *
 * **Pas de validation à la perte de focus**, contrairement au champ texte. Le
 * réflexe y est de cliquer ailleurs, mais ici « ailleurs » est souvent le
 * bouton de calendrier du champ lui-même : la sortie de focus enregistrerait la
 * date d'avant et refermerait la ligne au moment précis où l'utilisateur ouvre
 * la grille pour la changer. Deux boutons explicites, comme `MultiEditor`.
 *
 * Ce que `onSave` reçoit est de l'**ISO**, jamais ce que la ligne affichait.
 */
function DateEditor({
  label,
  value,
  onValider,
  onAnnuler,
}: {
  label: string;
  value: string | string[] | null;
  onValider: (v: string) => void;
  onAnnuler: () => void;
}) {
  /*
    La valeur de départ passe par `toISO`, qui accepte les DEUX écritures. C'est
    ce qui permet à `FieldRow` de vivre avec son unique prop `value` : que
    l'appelant l'ait donnée en ISO (`2026-09-12`) ou en français (`12/09/2026`),
    l'éditeur s'ouvre sur la bonne date. Une valeur illisible ouvre un champ
    vide plutôt que de refuser la correction.
  */
  const initiale = toISO(typeof value === 'string' ? value : '');
  const [iso, setIso] = React.useState<string | null>(initiale);

  /* Le même geste que le bouton, et la même règle de reclic : réenregistrer la
     date déjà en place ferme sans écrire. */
  const enregistrer = () => {
    if (iso === null || iso === initiale) onAnnuler();
    else onValider(iso);
  };

  return (
    <div
      className="flex flex-wrap items-center gap-sm"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onAnnuler();
        /*
          Entrée enregistre, comme sur l'éditeur texte : on tape la date, on
          valide, sans chercher le bouton. Le calendrier est monté dans un
          portail, donc son propre Entrée — celui qui choisit un jour — ne
          remonte pas jusqu'ici et ne peut pas déclencher les deux.
        */
        if (e.key === 'Enter') {
          e.preventDefault();
          enregistrer();
        }
      }}
    >
      <div className="min-w-0 flex-1">
        <DateField value={iso} onValue={setIso} ariaLabel={label} autoFocus />
      </div>
      <Button
        size="sm"
        // Rien à enregistrer tant que la frappe ne fait pas une date. Le champ
        // dit déjà pourquoi, juste en dessous — le bouton n'a pas à le répéter.
        disabled={iso === null}
        /* Réenregistrer la même date daterait la fiche d'une correction qui
           n'en est pas une — la règle du menu à choix, pour la même raison. */
        onClick={enregistrer}
      >
        Enregistrer
      </Button>
      <Button variant="outline" size="sm" onClick={onAnnuler}>
        Annuler
      </Button>
    </div>
  );
}
