import * as React from 'react';
import {
  Archive,
  ArrowsClockwise,
  ArrowsSplit,
  ArrowsMerge,
  BoxArrowUp,
  ArrowRight,
  ArrowSquareOut,
  Briefcase,
  Buildings,
  Calculator,
  ClipboardText,
  Crosshair,
  Elevator,
  Handshake,
  PaperPlaneRight,
  PaperPlaneTilt,
  Truck,
  UploadSimple,
  ArrowsDownUp,
  Calendar,
  CaretCircleDown,
  ChartBar,
  BookmarkSimple,
  Camera,
  CameraRotate,
  CameraSlash,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  ChatCircleDots,
  Check,
  CheckCircle,
  Copy,
  DotsThreeVertical,
  DownloadSimple,
  Columns,
  DotsSixVertical,
  Eye,
  EyeSlash,
  GearSix,
  FileCsv,
  FileXls,
  FilePdf,
  FileText,
  FileArrowUp,
  Folder,
  FolderOpen,
  Images,
  ImageSquare,
  Hash,
  Info,
  Lightning,
  LightningSlash,
  LinkSimple,
  LockSimple,
  MagnifyingGlass,
  MapPin,
  MapTrifold,
  Microphone,
  Minus,
  MinusCircle,
  PencilSimple,
  Plus,
  SidebarSimple,
  Certificate,
  Notepad,
  Coins,
  Toolbox,
  ListChecks,
  AppleLogo,
  GooglePlayLogo,
  Rows,
  Ruler,
  Screwdriver,
  ShieldCheck,
  SignOut,
  ArrowsOutSimple,
  ArrowsInSimple,
  NotePencil,
  Sliders,
  Stop,
  Tag,
  TextAa,
  ToggleLeft,
  Trash,
  User,
  UserCircle,
  Phone,
  ClockCounterClockwise,
  Timer,
  Export,
  EnvelopeSimple,
  Warning,
  WarningCircle,
  WarningOctagon,
  Bell,
  ChartLineUp,
  WifiSlash,
  HardHat,
  Receipt,
  Robot,
  Wrench,
  X,
  type Icon as PhosphorIcon,
  Siren,
  DeviceMobile,
  ThumbsUp,
  ThumbsDown,
  ArrowDown,
  Question,
  BookOpenText,
  CalendarCheck,
  CalendarDots,
  Polygon,
  Printer,
  House,
  Star,
  MagnifyingGlassPlus,
  SpeakerHigh,
  Play,
  Pause,
  ArrowCounterClockwise,
  Spinner,
  Circle as CircleOutline,
  CircleHalf,
  ArrowLineDown,
  ArrowLineUp,
  DoorOpen,
  Gear,
  NavigationArrow,
} from '@phosphor-icons/react';

import { glyphStroke, glyphWeight, iconSize, type IconRole, type IconWeightToken } from '../../src/icons';
import { cn } from '../_lib/cn';
import { CONSTELLATION } from './constellation';

type ProprietesDeDessin = React.SVGProps<SVGSVGElement> & { size?: number | string; weight?: string; mirrored?: boolean };

/** Le dessin de `aiAssist`, tracé ici : Phosphor n'en a pas de ce genre (voir ./constellation.ts). */
const Constellation = React.forwardRef<SVGSVGElement, ProprietesDeDessin>(function Constellation(
  { size = '1em', weight, mirrored, color = 'currentColor', ...props },
  ref,
) {
  // La graisse et le miroir n'ont pas de sens pour des points pleins et symétriques.
  void weight;
  void mirrored;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={color} {...props}>
      {CONSTELLATION.map((p) => <circle key={`${p.x}-${p.y}`} cx={p.x} cy={p.y} r={p.r} />)}
    </svg>
  );
}) as unknown as PhosphorIcon;

/** Le panneau simple EN MIROIR : la barre à droite, comme la colonne d'une fiche (12/11/2026). */
const SidebarSimpleADroite = React.forwardRef<unknown, React.ComponentProps<typeof SidebarSimple>>(
  function SidebarSimpleADroite(props, ref) {
    return <SidebarSimple ref={ref as never} mirrored {...props} />;
  },
) as unknown as PhosphorIcon;

// Le vocabulaire de `src/icons.ts` résolu en composants. Les dessins sont
// importés ici et nulle part ailleurs : c'est ce qui garantit qu'un rôle donne
// le même dessin dans tout le produit.
//
// **Le compte a été retiré de ce commentaire le 31/08/2026** : il disait « les
// 35 dessins » alors qu’il y en avait 65, et il n'avait aucune raison de rester
// juste — un rôle s'ajoute sans que personne pense à recompter. `Record` le
// vérifie, lui, à chaque compilation.
//
// Les clés doivent couvrir `IconRole` — TypeScript le vérifie via `Record`.
const GLYPHS: Record<IconRole, PhosphorIcon> = {
  next: CaretRight,
  previous: CaretLeft,
  expand: CaretDown,
  collapse: CaretUp,
  go: ArrowRight,
  close: X,

  search: MagnifyingGlass,
  add: Plus,
  subtract: Minus,
  edit: PencilSimple,
  delete: Trash,
  download: DownloadSimple,
  openExternal: ArrowSquareOut,
  filter: Sliders,
  moreActions: DotsThreeVertical,
  dictate: Microphone,
  stop: Stop,
  revealPassword: Eye,
  hidePassword: EyeSlash,
  showSidebar: SidebarSimple,
  hideSidebar: SidebarSimple,
  sidebarRight: SidebarSimpleADroite,
  settings: GearSix,

  compliant: CheckCircle,
  check: Check,
  discrepancy: Warning,
  blocking: WarningOctagon,
  notification: Bell,
  report: ChartLineUp,
  warning: WarningCircle,
  info: Info,
  notApplicable: MinusCircle,
  offline: WifiSlash,
  sync: Lightning,
  syncPaused: LightningSlash,

  photo: ImageSquare,
  photos: Images,
  takePhoto: Camera,
  photoUnavailable: CameraSlash,
  switchCamera: CameraRotate,

  columns: Columns,
  reorder: DotsSixVertical,
  sortNeutral: ArrowsDownUp,
  lock: LockSimple,
  bookmark: BookmarkSimple,
  list: Rows,
  map: MapTrifold,
  pdf: FilePdf,
  csv: FileCsv,
  excel: FileXls,

  document: FileText,
  tag: Tag,
  safety: ShieldCheck,
  maintenance: Wrench,
  measure: Ruler,
  aiAssist: Constellation,
  aiAgent: Robot,
  calculate: Calculator,
  recalculate: ArrowsClockwise,
  split: ArrowsSplit,
  merge: ArrowsMerge,
  restore: BoxArrowUp,

  survey: ClipboardText,
  equipment: Elevator,
  building: Buildings,
  client: Briefcase,
  contact: User,
  supplier: Truck,
  sector: Polygon,
  // Un casque et non une clé : la clé est déjà `maintenance`, et deux entrées
  // du rail (Visites, Techniciens) portaient le même dessin. Louis, 06/10/2026.
  technician: HardHat,
  deal: Handshake,
  contract: Certificate,
  quote: Notepad,
  billing: Coins,
  partQuote: Toolbox,
  todo: ListChecks,
  serviceOrder: Screwdriver,
  appStore: AppleLogo,
  playStore: GooglePlayLogo,
  invoice: Receipt,
  campaign: Crosshair,
  import: UploadSimple,
  request: PaperPlaneTilt,

  user: UserCircle,
  phone: Phone,
  emergencyPhone: Siren,
  mobileApp: DeviceMobile,
  recent: ClockCounterClockwise,
  deadline: Timer,
  stockOut: Export,
  planning: CalendarDots,
  email: EnvelopeSimple,
  conversation: ChatCircleDots,
  copy: Copy,
  folder: Folder,
  newVersion: FileArrowUp,
  moveTo: FolderOpen,
  archive: Archive,
  signOut: SignOut,
  send: PaperPlaneRight,
  maximize: ArrowsOutSimple,
  minimize: ArrowsInSimple,
  newConversation: NotePencil,
  thumbsUp: ThumbsUp,
  thumbsDown: ThumbsDown,
  scrollDown: ArrowDown,
  help: Question,
  documentation: BookOpenText,
  today: CalendarCheck,
  print: Printer,
  home: House,
  rating: Star,
  locateMe: NavigationArrow,
  view: Eye,
  zoomIn: MagnifyingGlassPlus,
  listen: SpeakerHigh,
  play: Play,
  pause: Pause,
  flash: Lightning,
  flashOff: LightningSlash,
  undo: ArrowCounterClockwise,
  loading: Spinner,
  pending: CircleOutline,
  partial: CircleHalf,
  zoneBottom: ArrowLineDown,
  zoneTop: ArrowLineUp,
  door: DoorOpen,
  secondEntrance: Copy,
  cabin: Elevator,
  mechanism: Gear,
  controls: Sliders,
  showEmpty: Eye,
  hideEmpty: EyeSlash,

  fieldText: TextAa,
  fieldNumber: Hash,
  fieldDate: Calendar,
  fieldChoice: CaretCircleDown,
  fieldLink: LinkSimple,
  fieldPerson: User,
  fieldGauge: ChartBar,
  fieldPlace: MapPin,
  fieldYesNo: ToggleLeft,
};

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'role' | 'ref'> {
  /** Le rôle, pas le dessin — voir `icones` dans `src/icons.ts`. */
  role: IconRole;
  /** Échelon de `iconSize`. Défaut `md` (18). */
  size?: keyof typeof iconSize;
  /** Échelon de `iconWeight`. Défaut `default` (deux tons ; un signe reste au trait, voir `glyphWeight`). */
  weight?: IconWeightToken;
  /**
   * Ce que l'icône dit, quand elle le dit seule.
   *
   * À laisser vide si un texte voisin porte déjà l'information : l'icône est
   * alors décorative, et la répéter fait bégayer le lecteur d'écran.
   */
  label?: string;
}

/**
 * Une icône du vocabulaire Arquos.
 *
 * La couleur est héritée (`currentColor`) : elle se règle sur le parent, jamais
 * ici — c'est ce qui permet à la même icône de suivre un texte muté ou un
 * bouton primaire sans variante supplémentaire.
 */
export function Icon({
  role,
  size = 'md',
  weight = 'default',
  label,
  className,
  ...props
}: IconProps) {
  const Glyph = GLYPHS[role];
  const renfort = glyphStroke(role, size, weight);
  return (
    <Glyph
      size={iconSize[size]}
      weight={glyphWeight(role, size, weight)}
      {...(renfort ? { stroke: 'currentColor', strokeWidth: renfort } : {})}
      /*
        Le rôle est écrit dans le DOM, et ce n'est pas décoratif.

        Le dessin seul ne se distingue pas : Phosphor rend un `svg` nu, sans
        classe ni marqueur, si bien qu'un harnais ne peut pas dire si un bouton
        porte trois points ou un chevron. Un test qui cherchait les trois points
        passait donc au vert alors qu'ils étaient là — il ne mesurait rien.

        Un attribut de données ne change rien au rendu et rend l'intention
        lisible, ce qui est exactement ce qu'un rôle d'icône veut dire.
      */
      data-role={role}
      className={cn('shrink-0', className)}
      {...(label
        ? { role: 'img', 'aria-label': label }
        : { 'aria-hidden': true, focusable: false })}
      {...props}
    />
  );
}
