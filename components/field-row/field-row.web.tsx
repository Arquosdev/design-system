'use client';

import * as React from 'react';

import { Icon } from '../icon/icon.web';
import { badgeVariants } from '../badge/badge.web';
import { InfoTip } from '../info-tip/info-tip.web';
import type { IconRole } from '../../src/icons';
import { InPlace, IN_PLACE_BOX, type InPlaceEditor, type InPlaceKind, type InPlaceSave } from '../in-place/in-place.web';
import { cn } from '../_lib/cn';
import { FIELD_PAIR } from '../_lib/field-pair';
import {
  dateText,
  STATUS_TEXT,
  EMPTY,
  type FieldOption,
  type FieldStatus,
} from './field-row.logic';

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
  /** `long` : un texte de plusieurs lignes, où Entrée va à la ligne. */
  kind?: InPlaceKind;
  options?: readonly FieldOption[];
  /**
   * Enregistre la correction. Rendre une PROMESSE : « Enregistrer » et « Annuler » se grisent
   * jusqu'à sa réponse, et un texte rendu est le REFUS, dit sous le champ qui garde la saisie.
   * Ne jamais poser ce refus à côté de la ligne : il pousserait la page.
   */
  onSave?: (value: string | string[]) => InPlaceSave;
  /**
   * La valeur se corrige à PLUSIEURS champs (l'adresse de connexion et le mot de passe actuel) : elle
   * garde ses pointillés, et le clic ouvre le panneau de droite de l'appelant (Louis, 31/12/2026,
   * ticket 1246t8zc1q4). À la place d'`onSave`. Un seul champ se corrige toujours sur place.
   */
  onEdit?: () => void;
  /**
   * La teinte de la VALEUR, quand elle dit un état (« Conforme », « À vérifier ») :
   * elle se lit alors en pastille, et reste cliquable pour se corriger (Thomas,
   * 04/11/2026). Ignorée quand la valeur est vide. À ne pas confondre avec
   * `status`, qui juge le champ (renseigné, manquant), pas ce qu'il contient.
   */
  tone?: 'success' | 'warning' | 'danger';
  status?: FieldStatus;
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
   * s'enrichit (`SearchPicker` et sa ligne « + Nouveau … »). Il reçoit la saisie en cours et
   * la CHANGE (`onValue`) ; il n'enregistre pas : les deux boutons restent ceux de la ligne.
   */
  editor?: (editor: InPlaceEditor) => React.ReactNode;
  /**
   * Rouvrir l'éditeur depuis l'extérieur — la valeur dont ce champ dépend vient
   * de changer, et celle-ci est périmée. Passer un nombre différent à chaque
   * demande : c'est le CHANGEMENT qui ouvre, pas la valeur.
   */
  requestOpen?: number;
  /** Ouvert dès son arrivée : la ligne paraît parce qu'on vient de la demander. */
  defaultOpen?: boolean;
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
 * Une ligne de champ OUVERT. Le libellé se centre sur la hauteur d'un contrôle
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


/*
  Le texte de la ligne en lecture.

  `kind` n'entre en jeu que pour les dates, et c'est délibéré : elles sont le
  seul genre dont la valeur STOCKÉE n'est pas la valeur LISIBLE. `2026-09-12`
  s'affiche « 12/09/2026 ». Les quatre autres genres passent par le chemin
  qu'ils ont toujours pris, à la ligne près.
*/
function afficher(value: string | string[] | null, kind: InPlaceKind): string {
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
  onEdit,
  status,
  tone,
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
  defaultOpen,
  landmark = false,
  readOnly = false,
  refusal,
  href,
  onOpen,
  className,
}: FieldRowProps) {
  const lien = Boolean(href || onOpen);
  const corrigible = Boolean(onSave || onEdit) && !readOnly && !lien;
  const editable = corrigible && !refusal;
  const refuse = Boolean(refusal) && !readOnly && !lien;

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

      {/* La valeur se corrige sur TOUTE la largeur de cette colonne (`IN_PLACE_BOX`), sans rien pousser :
          la saisie et ses deux boutons se posent par-dessus (Louis, 30/12/2026, ticket 1246t8zc08c). */}
      <div className="min-w-0" {...IN_PLACE_BOX}>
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
          ) : editable || refuse ? (
            <InPlace
              label={label}
              value={value}
              display={display}
              kind={kind}
              options={options}
              other={other}
              editor={editor}
              onSave={onSave}
              onEdit={onEdit}
              refusal={refuse ? refusal : undefined}
              tone={tone}
              requestOpen={requestOpen}
              defaultOpen={defaultOpen}
              title={origin}
              className="text-description"
            />
          ) : (
            <span
              title={origin}
              className={cn(
                'min-w-0 break-words text-description',
                kind === 'long' && 'whitespace-pre-line',
                // Plusieurs valeurs : une sous l'autre.
                plusieurs && 'inline-flex flex-col items-start',
                isEmpty ? 'text-text-muted' : 'text-text',
                tone && !isEmpty && cn(badgeVariants({ variant: TONE_BADGE[tone] }), 'mb-0 border-solid pb-0'),
              )}
            >
              {display && !isEmpty ? display
                // Une valeur par ligne, en texte (Louis, 26/11 et 15/12/2026) : ni pastilles, ni virgule,
                // qu'un libellé peut porter lui-même.
                : plusieurs
                  ? (value as string[]).map((v) => <span key={v}>{v}</span>)
                  : afficher(value, kind)}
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
        </div>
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
