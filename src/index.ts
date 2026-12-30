// Arquos design system — point d'entrée unique.
// À importer côté mobile et côté web :
//   import { colors, spacing, radius, typography } from '@arquos/design-system';
//
// Pour avoir tous les tokens d'un coup :
//   import { tokens } from '@arquos/design-system';

export {
  palette, core, colors, tagPalette, tagTone, TAG_TONES,
  type ColorToken, type TagTone,
} from './colors';
// Le site vitrine, à part : voir src/site.ts.
export { site, type SiteColorToken } from './site';
export {
  fontFamily,
  fontFamilyNative,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
  type TypographyToken,
} from './typography';
export { spacing, type SpacingToken } from './spacing';
export { radius, type RadiusToken } from './radius';
export {
  shadow, shadowNative, relief, reliefDanger, reliefOutline, reliefSecondary, reliefColors, reliefDangerColors, reliefNative, mixColor,
  type ShadowToken,
} from './elevation';
export { duration, easing, glide, type DurationToken } from './motion';
export { layers, type LayerToken } from './layers';
export { borderWidth, type BorderWidthToken } from './border';
export { controlHeight, touchHeight, type ControlHeightToken, type TouchHeightToken } from './control';
export { width, type WidthToken } from './sizes';

// --- Logique métier partagée -------------------------------------------
// Ce que les composants métier savent de l'ascenseur, sans une ligne de React :
// le vocabulaire et les règles, lisibles et testables des deux plateformes.
export {
  choiceMenu,
  valueText,
  isEmpty,
  emailValide,
  EMPTY,
  STATUS_TEXT,
  SAVE_TEXT,
  type FieldKind,
  type FieldStatus,
  type FieldSave,
  type FieldOption,
} from '../components/field-row/field-row.logic';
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
} from '../components/date-field/date-field.logic';
export { NOT_TAKEN, estEnTravers } from '../components/photo-tile/photo-tile.logic';
export {
  FAILURES,
  RETRY,
  failureKind,
  type FailureKind,
  type FailureWording,
} from '../components/empty-state/empty-state.logic';
export {
  iconSize,
  iconWeight,
  icons,
  LINE_ICONS,
  type IconSizeToken,
  type IconWeightToken,
  type IconRole,
  type IconName,
} from './icons';

import { palette, core, colors } from './colors';
import {
  fontFamily,
  fontFamilyNative,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
} from './typography';
import { spacing } from './spacing';
import { radius } from './radius';
import { shadow, shadowNative, relief, reliefNative } from './elevation';
import { duration, easing, glide } from './motion';
import { layers } from './layers';
import { borderWidth } from './border';
import { controlHeight, touchHeight } from './control';
import { width } from './sizes';
import { iconSize, iconWeight, icons } from './icons';

export const tokens = {
  palette,
  core,
  colors,
  fontFamily,
  fontFamilyNative,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
  spacing,
  radius,
  shadow,
  shadowNative,
  relief,
  reliefNative,
  duration,
  easing,
  glide,
  layers,
  borderWidth,
  controlHeight,
  touchHeight,
  width,
  iconSize,
  iconWeight,
  icons,
} as const;
export {
  STATUSES,
  statusEntry,
  statusKey,
  statusLabel,
  type StatusEntry,
  type StatusKey,
  type StatusObject,
  type StatusTone,
} from '../components/status-badge/status-badge.logic';
