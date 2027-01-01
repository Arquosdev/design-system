// Point d'entrée des composants web.
//
//   import { Button, Accordion, FieldRow } from '@arquos/design-system/web';
//
// Toujours importer d'ici, jamais un fichier de composant directement : le
// chemin interne peut changer, ce point d'entrée non.
//
// Les tokens s'importent séparément — ils ne dépendent pas de React :
//   import { colors, spacing } from '@arquos/design-system';

export { Button, buttonVariants, type ButtonProps } from './components/button/button.web';
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './components/accordion/accordion.web';
export { Badge, badgeVariants, type BadgeProps } from './components/badge/badge.web';
export { Tag, type TagProps } from './components/tag/tag.web';
export { tagPalette, tagTone, TAG_TONES, type TagTone } from './src/colors';
export {
  Card,
  CardHeader,
  CardActions,
  CardTitle,
  CardDescription,
  CardContent,
  CardList,
  CardFooter,
} from './components/card/card.web';
export { FlatSurfaces, useFlatSurfaces } from './components/_lib/flat-surfaces';
export { IDENTIFIER } from './components/_lib/identifier';
export { QUIET_LINK } from './components/_lib/quiet-link';
export { PAGE_TITLE } from './components/_lib/page-title';
export { FIELD_PAIR } from './components/_lib/field-pair';
export {
  InPlace,
  IN_PLACE_BOX,
  type InPlaceProps,
  type InPlaceEditor,
  type InPlaceKind,
  type InPlaceSave,
  type InPlaceValue,
} from './components/in-place/in-place.web';
export { AncreDeListe, useListInPlace, type InPlaceControl } from './components/_lib/in-place-context';
export { TABLE_HEAD } from './components/_lib/table-head';
export { ProgressBar, type ProgressBarProps } from './components/progress/progress.web';
export { ColorField, type ColorFieldProps } from './components/color-field/color-field.web';
export { IconField, type IconChoice, type IconFieldProps } from './components/icon-field/icon-field.web';
export { ThinkingDots, type ThinkingDotsProps } from './components/thinking-dots/thinking-dots.web';
export { Face, type FaceProps } from './components/face/face.web';
export { AiMark, type AiMarkProps } from './components/ai-mark/ai-mark.web';
export { DataTable, type DataTableProps } from './components/data-table/data-table.web';
export { Gauge, type GaugeProps } from './components/gauge/gauge.web';
export { Meter, type MeterProps } from './components/meter/meter.web';
export {
  RecordTable,
  TERTIARY_TABLE_INSET,
  TwoLineCell,
  type TableFormat,
  type TwoLineCellProps,
  type RecordTableProps,
  type RecordTableDensity,
  type RecordColumn,
} from './components/record-table/record-table.web';
export { RowActions, type RowAction, type RowActionsProps } from './components/record-table/row-actions.web';
export {
  SectionTable,
  type SectionTableProps,
  type SectionColumn,
} from './components/section-table/section-table.web';
export {
  compare,
  paginationLabel,
  selectionLabel,
  nextSort,
  twoLines,
  type SortState,
  type SortDirection,
} from './components/record-table/record-table.logic';
export { StatTile, type StatTileProps } from './components/stat-tile/stat-tile.web';
export { Metric, MetricRow, METRIC_ROW, type MetricProps } from './components/metric/metric.web';
export {
  ChartBars, ChartLine, ChartShare, ChartPivot, ChartRanking, ChartLegend, KeyFigure,
  type ChartBarsProps, type ChartLineProps, type ChartShareProps, type ChartShareItem, type ChartPivotProps,
  type ChartRankingProps, type ChartLegendProps, type KeyFigureProps, type ChartCategory, type ChartPoint,
  type ChartSeries, type ChartComparison,
} from './components/chart/chart.web';
export { niceScale, toneOf, SERIES_TONES, type SeriesTone } from './components/chart/chart.logic';
export { PhotoTile, type PhotoTileProps } from './components/photo-tile/photo-tile.web';
export {
  PhotoViewer,
  type PhotoViewerProps,
  type PhotoViewerAction,
  type PhotoView,
} from './components/photo-viewer/photo-viewer.web';
export {
  ToastProvider,
  useToast,
  type ToastProviderProps,
  type ToastContext,
  type ToastTone,
  type ToastAction,
  type AnnounceOptions,
} from './components/toast/toast.web';
export { SegmentedTabs, type SegmentedTabsProps, type Segment } from './components/segmented-tabs/segmented-tabs.web';
export { NavList, type NavListProps, type NavItem } from './components/nav-list/nav-list.web';
export {
  RecordLayout, RecordRail, RecordRailSkeleton, RecordZone, useRecordZone, SubTabs,
  type RecordLayoutProps, type RecordRailProps, type RecordZoneProps, type SubTab, type SubTabsProps,
} from './components/record-layout/record-layout.web';
export {
  FilterChips,
  type FilterChipsProps,
  type FilterChip,
} from './components/filter-chips/filter-chips.web';
export {
  MultiFilter,
  type MultiFilterProps,
  type MultiFilterOption,
} from './components/multi-filter/multi-filter.web';
export { matchesFilter } from './components/multi-filter/multi-filter.logic';
export { IconButton, type IconButtonProps } from './components/icon-button/icon-button.web';
export { Icon, type IconProps } from './components/icon/icon.web';
export { DrawnIcon, type DrawnIconProps, type IconDrawing } from './components/icon/drawn-icon.web';
/* Le vocabulaire d'icônes, pour les apps qui doivent NOMMER un rôle — c'est le
   cas de `FieldRow.action`, dont l'appelant choisit l'icône. */
export { type IconRole, type IconName } from './src/icons';
export { FieldRow, type FieldRowProps, type FieldRowInputProps } from './components/field-row/field-row.web';
// L'aide d'un champ ou d'un titre, en bulle sombre sur une icône (ticket 1246t8z94wh).
export { InfoTip, type InfoTipProps } from './components/info-tip/info-tip.web';
// La logique métier de FieldRow est aussi servie par le point d'entrée racine —
// c'est la même source, deux portes : le mobile la prendra par la racine.
export {
  choiceMenu,
  splitMultipleChoice,
  valueText,
  isEmpty,
  emailValide,
  EMPTY,
  ADD,
  emptyText,
  STATUS_TEXT,
  SAVE_TEXT,
  type FieldKind,
  type FieldStatus,
  type FieldSave,
  type FieldOption,
} from './components/field-row/field-row.logic';

export { DateField, DateCalendar, type DateFieldProps, type DateCalendarProps } from './components/date-field/date-field.web';
export { Markdown, type MarkdownProps } from './components/markdown/markdown.web';
export { analyser as analyserMarkdown, texteBrut as texteBrutDuMarkdown, hrefSur as lienSur } from './components/markdown/markdown.logic';
export { FileField, type FileFieldProps } from './components/file-field/file-field.web';
export { tailleLisible, correspond as fichierCorrespond, refus as refusDeFichier, trier as trierFichiers, type FichierLu } from './components/file-field/file-field.logic';
/*
  La logique de `DateField` est servie par les deux portes, comme celle de
  `FieldRow`. Elle n'est pas là par symétrie : `todayISO` et `toDisplay` sont ce
  qu'un écran appelle pour borner un champ ou afficher une date en lecture, et
  sans elles il réécrirait `new Date().toISOString().slice(0, 10)` — un décalage
  d'un jour selon le fuseau, la faute même que le composant existe pour fermer.
*/
export {
  toISO,
  toDisplay,
  isISO,
  todayISO,
  mask,
  inRange,
  refusal,
  monthGrid,
  monthLabel,
  shiftDay,
  shiftMonth,
  shiftMonthKeepingDay,
  daysInMonth,
  cellLabel,
  cursorFor,
  splitISO,
  DISPLAY_FORMAT,
  MONTHS,
  WEEKDAYS,
  WEEKDAYS_LONG,
  TODAY_LABEL,
  INVALID_TEXT,
  type DateCell,
  type MonthCursor,
} from './components/date-field/date-field.logic';

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  type AlertDialogActionProps,
} from './components/alert-dialog/alert-dialog.web';

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetBody,
  SheetFooter,
  SheetCloseButton,
  type SheetContentProps,
} from './components/sheet/sheet.web';

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from './components/command/command.web';
export type { CommandSize } from './components/command/command.web';

export { Combobox, SEARCH_THRESHOLD } from './components/combobox/combobox.web';
export type { ComboboxOption, ComboboxProps } from './components/combobox/combobox.web';
export { SearchPicker, type SearchPickerProps } from './components/search-picker/search-picker.web';
export { pickerInputText, pickerPlaceholder } from './components/search-picker/search-picker.logic';

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from './components/popover/popover.web';

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectSize,
} from './components/select/select.web';

// --- Attente, vide, condition ------------------------------------------
// Trois composants remontés depuis le mobile, qui les avait et que le design
// system n'avait pas. Voir CONVERGENCE.md — le premier mouvement va du mobile
// vers le dépôt partagé, pas l'inverse.
export { Skeleton, SkeletonRows, type SkeletonProps, type SkeletonRowsProps } from './components/skeleton/skeleton.web';
export {
  EmptyState,
  EmptyStateError,
  type EmptyStateProps,
} from './components/empty-state/empty-state.web';
export { Banner, type BannerProps, type BannerTone } from './components/banner/banner.web';
export { Avatar, type AvatarProps } from './components/avatar/avatar.web';

// --- Formulaire ---------------------------------------------------------
// Les primitives de saisie. `Select` et `Combobox` sont plus haut : ils
// choisissent dans une liste, ils ne recueillent pas une frappe.
export { Input } from './components/input/input.web';
// Ce que le navigateur remplit : un champ qui pose son propre `<input>` prend `NO_AUTOFILL`, sinon Chrome y devine une carte bancaire.
export { NO_AUTOFILL, defaultAutoComplete } from './components/_lib/autofill';
export { SearchField, searchFrameClass, type SearchFieldProps, type SearchFieldTone } from './components/search-field/search-field.web';
export { searchKeyAction, type SearchKeyAction } from './components/search-field/search-field.logic';
export {
  PasswordInput,
  type PasswordInputProps,
} from './components/password-input/password-input.web';
export {
  passwordToggleLabel,
  passwordToggleLabels,
} from './components/password-input/password-input.logic';
export { Textarea } from './components/textarea/textarea.web';
export { Label } from './components/label/label.web';
export { Checkbox } from './components/checkbox/checkbox.web';
export { RadioGroup, RadioGroupItem } from './components/radio-group/radio-group.web';
export { Switch } from './components/switch/switch.web';

// --- Composer une liste ---------------------------------------------------
// Écrits d'abord dans l'app, puis remontés ici : ils n'ont rien de propre aux
// équipements, et la liste des affaires en aura besoin à l'identique.
export { Drawer, DrawerSection, type DrawerProps } from './components/drawer/drawer.web';
export {
  Toolbar, ToolButton, ToolbarSearch, ToolbarSpacer, type ToolButtonProps, type ToolbarSearchProps,
} from './components/toolbar/toolbar.web';
export {
  SelectionBar, SelectionAction, type SelectionActionProps,
} from './components/selection-bar/selection-bar.web';
export {
  ActiveFilters, type ActiveFilter, type ActiveFiltersProps,
} from './components/active-filters/active-filters.web';
export { TableFooter, type TableFooterProps } from './components/table-footer/table-footer.web';
export { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuSub, MenuTrigger, MENU_CONTENT, type MenuContentProps, type MenuItemProps, type MenuSubProps } from './components/menu/menu.web';

export { HEADER_ACTIONS, HeaderActions, PAGE_HEAD, PageHeader, readHeaderControls, type PageHeaderProps } from './components/page-header/page-header.web';
export { buttonIconDefect, DESTRUCTIVE_LABEL, headerActionsDefects, headerControlKind, menuIconsDefect, TEXT_BUTTON_ICONS, type HeaderControl, type HeaderControlKind, type MenuEntry } from './components/page-header/header-actions.logic';
export { Trail, TrailBackProvider, type TrailBack, type TrailProps, type TrailStep } from './components/trail/trail.web';
export { Timeline, type TimelineItem, type TimelineProps, type TimelineStep, type TimelineState } from './components/timeline/timeline.web';
export { PageBody, type PageBodyProps } from './components/page-body/page-body.web';

export { cn } from './components/_lib/cn';
export { dateCourte, type OptionsDeDate } from './components/_lib/date';
export { StatusBadge, type StatusBadgeProps } from './components/status-badge/status-badge.web';
export {
  STATUSES,
  statusEntry,
  statusKey,
  statusLabel,
  type StatusEntry,
  type StatusKey,
  type StatusObject,
  type StatusTone,
} from './components/status-badge/status-badge.logic';
export {
  Surface, FieldSurface, SurfaceFooter, Group, GroupTitle, GroupLink, DetailGroup, DetailRow, DETAIL_FIELD_ROWS,
  SURFACE, FIELD_ROWS, FIELD_ROWS_NARROW, SURFACE_TABLE, GROUP_TITLE, GROUP_LINK,
  RecordSection, FieldColumns, SECTION_RULE, FIELD_COLUMNS, FIELD_COLUMNS_NARROW, type RecordSectionFormat, type SectionProps,
} from './components/surface/surface.web';
export { IndicatorsSection, Indicator } from './components/indicators-section/indicators-section.web';
export { FieldsSection } from './components/fields-section/fields-section.web';
export { ListSection, ListRows, ListRow, type ListRowProps } from './components/list-section/list-section.web';
export { GallerySection } from './components/gallery-section/gallery-section.web';
export { SectionSkeleton, RecordSkeleton, type SectionSkeletonProps, type RecordSkeletonProps } from './components/section-skeleton/section-skeleton.web';
export { AddRow, CreationButton, LIBELLE_DE_CREATION, useHeaderCreation } from './components/creation/creation.web';
