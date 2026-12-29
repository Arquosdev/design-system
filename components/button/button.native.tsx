import * as React from 'react';
import {
  Alert,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '../../src/colors';
import { reliefNative, shadow } from '../../src/elevation';
import { touchHeight } from '../../src/control';
import type { IconRole } from '../../src/icons';
import { radius } from '../../src/radius';
import { spacing } from '../../src/spacing';
import { Icon } from '../icon/icon.native';
import { Text } from '../text/text.native';
import { debordTactile } from './button.logic';

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
export type ButtonSize = 'default' | 'sm' | 'icon';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Le libellé. Une chaîne : un bouton dit ce qu'il fait, en mots. */
  children: string;
  variant?: ButtonVariant;
  /**
   * `default` 44, `sm` 36 (touché sur 44, par `hitSlop`), `icon` 44 de côté.
   *
   * **Ce sont les crans du MOBILE, pas ceux du web** (36 / 30 / 44), et la
   * divergence est écrite dans la fiche : 44 points est la cible tactile sous
   * laquelle on ne descend pas au doigt, et ces boutons se pressent dehors,
   * en gants, d'une main. Le corps du libellé suit : `body` (16) et non
   * `small` (14).
   */
  size?: ButtonSize;
  /** Une icône du vocabulaire, avant le libellé. */
  icon?: IconRole;
  /**
   * `end` pose l'icône après le libellé : la flèche d'un geste qui mène à la
   * suite (« Continuer · Travaux → »). `start` par défaut (recette de Thomas,
   * 21/10/2026).
   */
  iconPosition?: 'start' | 'end';
  /** L'action est en cours : le libellé cède la place à l'indicateur, la largeur ne bouge pas. */
  loading?: boolean;
  /** Le geste est impossible ici, et on peut dire pourquoi. Voir la fiche. */
  inactive?: boolean;
  /**
   * La raison. Toucher le bouton inactif l'affiche dans une alerte native, et le lecteur
   * d'écran la lit. Elle ne s'écrit PAS sous le bouton (Louis, 13/12/2026 : « tu cliques sur
   * un bouton grisé […] un truc natif qui t'explique pourquoi […] j'aime pas les textes en
   * dessous »).
   */
  inactiveReason?: string;
  style?: StyleProp<ViewStyle>;
}

/*
  Les six variantes du web, aux mêmes teintes, lues dans `tokens.tailwind.css` :
  `secondary` est `infoBg` / `onInfoBg`, `outline` un fond blanc cerné de l'ombre `control`, comme le web
  (13/12/2026), `destructive` le rouge `danger` sous du blanc.

  **L'état inactif est la même plaque grise pour toutes les variantes**, comme
  sur le web : un bouton indisponible doit cesser de ressembler à la variante
  qu'il était, sinon il continue de promettre son geste. `disabled` garde
  l'opacité à 0,5 — c'est le contrôle qui n'est pas là pour cet utilisateur,
  et dont il n'y a rien à dire.
*/
const VARIANTES: Record<ButtonVariant, { fond: ViewStyle; encre: string; presse: ViewStyle }> = {
  // En relief, comme sur le web (Louis, 29/12/2026) ; enfoncé, il s'aplatit.
  default: { fond: reliefNative.primary, encre: colors.textOnDark, presse: reliefNative.pressed },
  secondary: { fond: { backgroundColor: colors.infoBg }, encre: colors.onInfoBg, presse: { opacity: 0.8 } },
  // Gris pâle à bordure douce, comme sur le web (Louis, 07/10/2026).
  // Comme le web (Louis, 13/12/2026 : « en fond blanc comme sur la partie web ») : fond blanc, AUCUNE
  // bordure, le contour est l'ombre `control` — la même chaîne que le web, que la nouvelle architecture lit.
  outline: {
    fond: { backgroundColor: colors.bg, boxShadow: shadow.control },
    encre: colors.text,
    presse: { backgroundColor: colors.bgMuted, boxShadow: shadow.controlHover },
  },
  ghost: { fond: { backgroundColor: 'transparent' }, encre: colors.textMuted, presse: { backgroundColor: colors.bgMuted } },
  destructive: { fond: { backgroundColor: colors.danger }, encre: colors.textOnDark, presse: { opacity: 0.9 } },
  link: { fond: { backgroundColor: 'transparent', paddingHorizontal: 0 }, encre: colors.primary, presse: { opacity: 0.7 } },
};

export function Button({
  children,
  variant = 'default',
  size = 'default',
  icon,
  iconPosition = 'start',
  loading = false,
  inactive = false,
  inactiveReason,
  disabled,
  style,
  onPress,
  ...props
}: ButtonProps) {
  const v = VARIANTES[variant];
  const bloque = !!disabled || loading;
  const encre = inactive ? colors.onInactiveBg : v.encre;
  const petit = size === 'sm';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: bloque || inactive, busy: loading }}
      accessibilityHint={inactive ? inactiveReason : undefined}
      disabled={bloque}
      // Un bouton inactif RESTE pressable : le lecteur d'écran le trouve, et le toucher dit
      // pourquoi il est gris, dans une alerte native, au lieu d'une ligne sous le bouton.
      onPress={inactive ? (inactiveReason ? () => Alert.alert(inactiveReason) : undefined) : onPress}
      // Le petit (36) se touche sur 44 points, comme le petit `IconButton` :
      // la cible tactile ne descend pas sous 44, le dessin si.
      hitSlop={petit ? debordTactile(touchHeight.sm) : undefined}
      {...props}
      style={({ pressed }) => [
        styles.bouton,
        petit ? styles.petit : styles.normal,
        size === 'icon' && styles.carre,
        inactive ? styles.inactif : v.fond,
        pressed && !bloque && !inactive && v.presse,
        bloque && styles.desactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={encre} />
      ) : (
        <>
          {icon && iconPosition === 'start' ? <Icon role={icon} size={petit ? 'sm' : 'md'} color={encre} /> : null}
          <Text
            variant={petit ? 'small' : 'body'}
            numberOfLines={1}
            style={[
              { color: encre, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
              variant === 'link' && styles.souligne,
            ]}
          >
            {children}
          </Text>
          {icon && iconPosition === 'end' ? <Icon role={icon} size={petit ? 'sm' : 'md'} color={encre} /> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    // 12 points d'arrondi sur le mobile, comme la recherche et les onglets de la refonte (Louis, 13/12/2026 : « avant, c'était vraiment un format pilule […] il faut aligner ça partout ») ; la pilule du 07/10/2026 est défaite.
    // Le bouton web garde `radius.control`.
    borderRadius: radius.lg,
  },
  normal: { minHeight: touchHeight.md, paddingHorizontal: spacing.base },
  petit: { minHeight: touchHeight.sm, paddingHorizontal: spacing.md },
  carre: { width: touchHeight.md, paddingHorizontal: 0 },
  inactif: {
    backgroundColor: colors.inactiveBg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  desactive: { opacity: 0.5 },
  souligne: { textDecorationLine: 'underline' },
});
