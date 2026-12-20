import * as React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../src/colors';
import { radius } from '../../src/radius';
import { iconSize } from '../../src/icons';
import { spacing } from '../../src/spacing';
import { Icon } from '../icon/icon.native';
import { Text } from '../text/text.native';
import { debordTactile } from '../button/button.logic';

/*
  L'aide d'un champ ou d'un titre, en bulle (Louis, 13/12/2026, ticket 1246t8z94wh).

  Sur le téléphone il n'y a pas de survol : la bulle s'ouvre au TOUCHER de l'icône et se
  referme au second toucher, ou en touchant la bulle. Elle se pose SOUS la ligne, dans le
  flux, plutôt qu'en surimpression : une bulle absolue serait rognée par le défilement
  qui la contient. Le texte est annoncé par le lecteur d'écran avec le bouton
  (`accessibilityHint`), bulle ouverte ou non.

  Deux pièces, parce que l'icône et la bulle ne vivent pas au même endroit : l'icône à
  droite du libellé, la bulle sous la ligne. `useInfoTip` les relie.
*/

export function useInfoTip() {
  const [ouverte, setOuverte] = React.useState(false);
  return { ouverte, basculer: () => setOuverte((o) => !o), fermer: () => setOuverte(false) };
}

export interface InfoTipButtonProps {
  /** Ce que l'aide explique : « Aide : Technicien ». */
  label: string;
  /** Le texte de l'aide, annoncé avec le bouton. */
  text: string;
  open: boolean;
  onToggle: () => void;
}

export function InfoTipButton({ label, text, open, onToggle }: InfoTipButtonProps) {
  return (
    <Pressable
      onPress={onToggle}
      // L'icône fait 14 points : elle se touche sur 44.
      hitSlop={debordTactile(iconSize.xs)}
      accessibilityRole="button"
      accessibilityLabel={`Aide : ${label}`}
      accessibilityHint={text}
      accessibilityState={{ expanded: open }}
      style={styles.bouton}
    >
      <Icon role="info" size="xs" color={open ? colors.textMuted : colors.textSubtle} />
    </Pressable>
  );
}

export interface InfoTipBubbleProps {
  text: string;
  open: boolean;
  onClose: () => void;
  style?: StyleProp<ViewStyle>;
}

export function InfoTipBubble({ text, open, onClose, style }: InfoTipBubbleProps) {
  if (!open) return null;
  return (
    <Pressable onPress={onClose} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.bulle, style]}>
        <Text variant="caption" style={styles.texte}>{text}</Text>
      </View>
    </Pressable>
  );
}

/** L'icône et sa bulle d'un seul tenant, pour un titre : la bulle s'ouvre sous l'icône. */
export function InfoTip({ label, children }: { label: string; children: string }) {
  const { ouverte, basculer, fermer } = useInfoTip();
  return (
    <View>
      <InfoTipButton label={label} text={children} open={ouverte} onToggle={basculer} />
      <InfoTipBubble text={children} open={ouverte} onClose={fermer} />
    </View>
  );
}

const styles = StyleSheet.create({
  bouton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulle: {
    marginTop: spacing.xs,
    backgroundColor: colors.text,
    borderRadius: radius.block,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  texte: {
    color: colors.textOnDark,
  },
});
