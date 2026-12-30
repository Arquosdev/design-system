import * as React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import {
  Archive,
  ArrowsClockwise,
  ArrowsSplit,
  ArrowsMerge,
  BoxArrowUp,
  ArrowRight,
  ArrowSquareOut,
  ArrowsDownUp,
  BookmarkSimple,
  Briefcase,
  Buildings,
  Calculator,
  Calendar,
  Camera,
  CameraRotate,
  CameraSlash,
  CaretCircleDown,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  ChartBar,
  ChatCircleDots,
  Check,
  CheckCircle,
  ClipboardText,
  Columns,
  Copy,
  Crosshair,
  DotsSixVertical,
  DotsThreeVertical,
  DownloadSimple,
  Elevator,
  Eye,
  EyeSlash,
  FileCsv,
  FileXls,
  FilePdf,
  FileText,
  FileArrowUp,
  Folder,
  FolderOpen,
  GearSix,
  Handshake,
  Hash,
  ImageSquare,
  Images,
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
  PaperPlaneRight,
  PaperPlaneTilt,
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
  Truck,
  UploadSimple,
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
  CircleIcon as CircleOutline, // « Circle » se nomme CircleIcon dans phosphor-react-native 3
  CircleHalf,
  ArrowLineDown,
  ArrowLineUp,
  DoorOpen,
  Gear,
  NavigationArrow,
} from 'phosphor-react-native';

import { colors } from '../../src/colors';
import { glyphStroke, glyphWeight, iconSize, type IconRole, type IconWeightToken } from '../../src/icons';
import { Face } from '../face/face.native';

/** Le dessin de `aiAssist` : le visage de l'assistant, bleu, ou blanc sur un fond bleu (voir ../face). */
function AssistantFace({ size = 18, color, still, style, accessibilityLabel }: { size?: number; color?: string; still?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string }) {
  // À la taille des autres icônes, dont le dessin ne touche pas le bord de sa boîte.
  const cote = Math.round((size * 24) / 26);
  return <Face size={cote} still={still} color={color} inverse={color === colors.textOnDark} label={accessibilityLabel} style={[{ margin: (size - cote) / 2 }, style]} />;
}

/** Le panneau simple EN MIROIR : la barre à droite, comme la colonne d'une fiche (12/11/2026). */
const SidebarSimpleADroite = React.forwardRef<unknown, React.ComponentProps<typeof SidebarSimple>>(
  function SidebarSimpleADroite(props, ref) {
    // Le dessin passe par un type large : les types de React du mobile (19.1) ne portent pas `ref` dans IconProps.
    const Dessin = SidebarSimple as unknown as React.ComponentType<Record<string, unknown>>;
    return <Dessin ref={ref} mirrored {...props} />;
  },
) as unknown as PhosphorIcon;

// Le MÊME tableau que `icon.web.tsx`, dessin pour dessin : les deux lisent
// `IconRole`, et TypeScript refuse qu'un rôle manque d'un côté. Les 37 dessins
// sont importés ici et nulle part ailleurs dans l'app mobile.
const DESSINS: Record<IconRole, PhosphorIcon> = {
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
  aiAssist: AssistantFace as unknown as PhosphorIcon,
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

export interface IconProps {
  /** Le rôle, pas le dessin — voir `icones` dans `src/icons.ts`. */
  role: IconRole;
  /** Échelon de `iconSize`. Défaut `md` (18). */
  size?: keyof typeof iconSize;
  /** Échelon de `iconWeight`. Défaut `default` (deux tons ; un signe reste au trait, voir `glyphWeight`). */
  weight?: IconWeightToken;
  /**
   * Ce que l'icône dit, quand elle le dit seule. Vide, elle est décorative et
   * se masque aux lecteurs d'écran — même règle que sur le web.
   */
  label?: string;
  /**
   * **La seule prop qui n'existe pas sur le web.** Là-bas la couleur est
   * héritée (`currentColor`) ; React Native n'a pas d'héritage entre une vue
   * et son icône, donc l'appelant la donne. `colors.text` par défaut — ce
   * qu'un texte courant aurait.
   */
  color?: string;
  /** `aiAssist` seulement : le visage immobile, dans une barre de navigation. Ailleurs, il est animé. */
  still?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Icon({
  role,
  size = 'md',
  weight = 'default',
  label,
  color = colors.text,
  still,
  style,
}: IconProps) {
  const Dessin = DESSINS[role];
  const renfort = glyphStroke(role, size, weight);
  return (
    <Dessin
      size={iconSize[size]}
      weight={glyphWeight(role, size, weight)}
      {...(renfort ? { stroke: color, strokeWidth: renfort } : {})}
      color={color}
      {...(role === 'aiAssist' ? { still } : {})}
      style={style}
      {...(label
        ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
        : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no' as const })}
    />
  );
}
