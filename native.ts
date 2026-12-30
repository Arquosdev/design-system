// Point d'entrée des composants React Native.
//
//   import { Button, Card, Text } from '@arquos/design-system/native';
//
// Le pendant de `web.ts`, aux mêmes noms : `CONVERGENCE.md` promet une seule
// bibliothèque de noms et deux implémentations. Toujours importer d'ici, jamais
// un fichier de composant directement.
//
// Les tokens s'importent séparément — ils ne dépendent pas de React :
//   import { colors, spacing } from '@arquos/design-system';
//
// **Ces fichiers ne sont pas vérifiés par le `tsc` du design system**, qui n'a
// pas `react-native` dans ses dépendances (tsconfig les exclut). C'est le `tsc`
// de l'app qui les consomme qui les vérifie, en suivant le lien de fichier.
// Le jour où le design system prend `react-native` en dépendance de
// développement, l'exclusion tombe.

export { Text, type TextProps, type TextTone } from './components/text/text.native';
export { Markdown, type MarkdownProps } from './components/markdown/markdown.native';
export { texteBrut as texteBrutDuMarkdown } from './components/markdown/markdown.logic';
export { Icon, type IconProps } from './components/icon/icon.native';
export { type IconRole, type IconName } from './src/icons';
export { ThinkingDots, type ThinkingDotsProps } from './components/thinking-dots/thinking-dots.native';
export { Face, type FaceProps } from './components/face/face.native';
export { AiMark, type AiMarkProps } from './components/ai-mark/ai-mark.native';
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from './components/button/button.native';
export {
  IconButton,
  type IconButtonProps,
  type IconButtonVariant,
  type IconButtonSize,
} from './components/icon-button/icon-button.native';
export { Badge, type BadgeProps, type BadgeVariant } from './components/badge/badge.native';
export { ScreenHeader, type ScreenHeaderProps } from './components/screen-header/screen-header.native';
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardList,
  CardFooter,
} from './components/card/card.native';
export {
  SegmentedTabs,
  type SegmentedTabsProps,
  type Segment,
} from './components/segmented-tabs/segmented-tabs.native';
export { Input, type InputProps } from './components/input/input.native';
export { PasswordInput, type PasswordInputProps } from './components/password-input/password-input.native';
export { Label, type LabelProps } from './components/label/label.native';
export {
  EmptyState,
  EmptyStateError,
  type EmptyStateProps,
} from './components/empty-state/empty-state.native';
export { Skeleton, type SkeletonProps } from './components/skeleton/skeleton.native';
export { Banner, type BannerProps, type BannerTone } from './components/banner/banner.native';
export { Accordion, type AccordionProps } from './components/accordion/accordion.native';
export { FieldRow, type FieldRowProps } from './components/field-row/field-row.native';
export { InfoTip, InfoTipBubble, InfoTipButton, useInfoTip } from './components/info-tip/info-tip.native';
/* La logique de FieldRow est aussi servie par le point d'entrée racine — même
   source, deux portes. */
export {
  EMPTY,
  ADD,
  emptyText,
  type FieldKind,
  type FieldOption,
  type FieldSave,
  type FieldStatus,
} from './components/field-row/field-row.logic';
export { StatusBadge, type StatusBadgeProps } from './components/status-badge/status-badge.native';
export { Tag, type TagProps } from './components/tag/tag.native';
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

// Une seule forme de date, lue par le web et le mobile (motif E).
export { dateCourte, type OptionsDeDate } from './components/_lib/date';
