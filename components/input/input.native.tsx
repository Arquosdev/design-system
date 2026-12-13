import * as React from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors } from '../../src/colors';
import { touchHeight } from '../../src/control';
import { radius } from '../../src/radius';
import { spacing } from '../../src/spacing';
import { fontFamilyNative, typography } from '../../src/typography';

export interface InputProps extends TextInputProps {
  /** La valeur est refusée : bordure `danger`. Le pendant d'`aria-invalid`. */
  invalid?: boolean;
}

/*
  Le champ du web, aux cotes du mobile.

  **Deux divergences, toutes deux écrites dans la fiche.** La hauteur est
  `touchHeight.md` (44) et non 36 : c'est la cible tactile sous laquelle on
  ne descend pas au doigt, et c'est la hauteur du `Button` natif, pour que les
  deux s'alignent côte à côte comme sur le web. Le corps est `body` (16) et non
  `small` (14) : on tape dehors, en marchant, et le texte qu'on tape est celui
  qu'on relit le moins bien.

  **Et une troisième, depuis le 10/10/2026 : l'arrondi.** Sur le téléphone, le
  bouton et les onglets sont des pilules ; un champ à 4 points d'arrondi
  détonnait à côté d'eux (Louis : « les inputs mobile ne sont pas très
  cohérents avec le reste […] coins peu arrondis alors que tout le reste est
  très arrondi »). Sur une ligne, le champ est donc une pilule, comme le bouton
  qu'il côtoie ; sur plusieurs lignes, `xl` (16) : une pilule haute se lit
  comme une bulle, pas comme un champ. Le retrait suit l'arrondi, pour que le
  texte ne touche pas la courbe.

  Le reste est identique : bordure `border`, `primary` au focus, `danger`
  quand la valeur est refusée.
*/
export const Input = React.forwardRef<TextInput, InputProps>(function Input(
  { invalid = false, editable = true, style, onFocus, onBlur, ...props },
  ref,
) {
  const [focus, setFocus] = React.useState(false);
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.primary}
      editable={editable}
      accessibilityState={{ disabled: !editable }}
      {...(invalid ? { accessibilityInvalid: true } : {})}
      onFocus={(e) => {
        setFocus(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        onBlur?.(e);
      }}
      {...props}
      style={[
        styles.champ,
        props.multiline ? styles.plusieursLignes : null,
        focus && styles.focus,
        invalid && styles.invalide,
        !editable && styles.inactif,
        style,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  champ: {
    height: touchHeight.md,
    width: '100%',
    minWidth: 0,
    // 12 points d'arrondi sur le mobile, comme la recherche et les onglets de la refonte (Louis, 13/12/2026 : « avant, c'était vraiment un format pilule […] il faut aligner ça partout ») ; la pilule du 07/10/2026 est défaite.
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.base,
    paddingVertical: 0,
    fontSize: typography.body.fontSize,
    fontFamily: fontFamilyNative[400],
    color: colors.text,
  },
  focus: {
    borderColor: colors.primary,
    borderWidth: 2,
    // La bordure s'épaissit d'un point : le retrait recule d'autant, pour que
    // le texte ne saute pas au focus.
    paddingHorizontal: spacing.base - 1,
  },
  // Plusieurs lignes : le même arrondi que sur une ligne, la hauteur libre, le texte en haut.
  plusieursLignes: {
    borderRadius: radius.lg,
    height: undefined,
    minHeight: touchHeight.md * 2,
    paddingVertical: spacing.sm,
    textAlignVertical: 'top',
  },
  invalide: {
    borderColor: colors.danger,
  },
  inactif: {
    opacity: 0.5,
  },
});
