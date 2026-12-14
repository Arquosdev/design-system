import * as React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../src/colors';
import { shadowNative } from '../../src/elevation';
import { radius } from '../../src/radius';
import { spacing } from '../../src/spacing';
import { Text } from '../text/text.native';

export interface Segment {
  id: string;
  label: string;
  count?: number | string;
  /**
   * Un point rouge juste après le libellé : il y a quelque chose à y regarder
   * (« Propositions » quand une panne attend une réponse, Louis, 13/12/2026).
   * Il dit qu'il y a, pas combien : un compte prendrait la largeur du libellé.
   */
  alerte?: boolean;
}

export interface SegmentedTabsProps {
  segments: readonly Segment[];
  value: string;
  onChange: (id: string) => void;
  /** Ce que le groupe sépare, pour l'annoncer. Même nom que sur le web. */
  ariaLabel: string;
  /**
   * `equal` (défaut) : chaque segment prend la même part. `content` : chaque segment
   * part de la largeur de son libellé et de son compteur, et le reste se partage.
   * Pour quatre segments sur un téléphone (« Ma journée », 16/11/2026).
   */
  fit?: 'equal' | 'content';
  style?: StyleProp<ViewStyle>;
}

/*
  La forme du web, et plus celle de Bubble : une piste `bgMuted`, le segment
  actif en blanc détaché par l'ombre `card`, les autres en `textMuted`. Le bleu
  plein qui glissait sous l'onglet actif est parti — il faisait du sélecteur de
  vue la chose la plus voyante de l'écran, au-dessus du bouton d'action, et le
  bleu est réservé à ce qu'on FAIT et à l'entrée de navigation active.

  Chaque segment prend la même largeur (`flex: 1`), quelle que soit la
  longueur de son libellé : sinon la piste tressaute d'un onglet à l'autre.
  Le libellé ne se coupe pas en deux lignes ; il rétrécit d'abord.
*/
export function SegmentedTabs({ segments, value, onChange, ariaLabel, fit = 'equal', style }: SegmentedTabsProps) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={ariaLabel} style={[styles.piste, style]}>
      {segments.map((segment) => {
        const actif = segment.id === value;
        return (
          <Pressable
            key={segment.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: actif }}
            accessibilityLabel={
              (segment.count !== undefined && segment.count !== ''
                ? `${segment.label}, ${segment.count}`
                : segment.label) + (segment.alerte ? ', à regarder' : '')
            }
            onPress={() => onChange(segment.id)}
            style={[styles.segment, fit === 'content' ? styles.segmentAuContenu : styles.segmentEgal, actif && styles.segmentActif]}
          >
            <Text
              variant="small"
              tone={actif ? 'text' : 'muted'}
              numberOfLines={1}
              /*
                **Plus d'`adjustsFontSizeToFit`.** Il réduisait le libellé
                bien en deçà des 85 % annoncés quand la piste était étroite —
                « Équipements » devenait illisible à côté de « Relevés » sur
                la carte de myArquos, mesuré le 22/09/2026. Un libellé qui ne
                tient pas se coupe : c'est visible, donc corrigeable. Un
                libellé qui rétrécit en silence ne l'est pas.
              */
              style={[styles.libelle, { fontWeight: actif ? '600' : '500' }]}
            >
              {segment.label}
            </Text>
            {segment.count !== undefined && segment.count !== '' ? (
              <Text
                variant="small"
                tone={actif ? 'primary' : 'muted'}
                style={[styles.count, { fontWeight: actif ? '600' : '500' }]}
              >
                {segment.count}
              </Text>
            ) : null}
            {segment.alerte ? <View style={styles.alerte} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// Le corps du libellé d'onglet sur le téléphone. Pas de jeton à 15 : le texte courant est à 14,
// le sous-titre à 16 ; 14 se lisait petit dans une piste de 46 points.
const LIBELLE = 15;

const styles = StyleSheet.create({
  piste: {
    flexDirection: 'row',
    gap: spacing.xxs,
    // 12 points d'arrondi sur le mobile, comme la recherche et les onglets de la refonte (Louis, 13/12/2026 : « avant, c'était vraiment un format pilule […] il faut aligner ça partout ») ; la pilule du 07/10/2026 est défaite.
    borderRadius: radius.lg,
    // Un cran plus soutenu que la toile grise des listes (design-eu).
    backgroundColor: colors.inactiveBg,
    // Quatre points autour des segments, et non deux : l'onglet blanc se détache de sa piste
    // (maquette de la page visite, validée par Louis le 09/12/2026 : « mieux que ceux qu'on a déjà »).
    padding: spacing.xs,
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    // Le segment choisi suit la piste, au retrait près.
    borderRadius: radius.lg - spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    // 38 points de haut : la piste fait 46 avec sa marge, un bouton du pied en fait 52.
    minHeight: spacing['3xl'] - spacing.xxs,
  },
  segmentEgal: {
    flex: 1,
  },
  // Part de la largeur de son contenu, puis grandit : un long libellé n'est pas coupé pour
  // laisser de la place vide à un court. Pas de `flex: 1` dessous : il imposerait une base nulle.
  segmentAuContenu: {
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: spacing.xs,
  },
  segmentActif: {
    backgroundColor: colors.bg,
    ...shadowNative.card,
    // Une ombre courte et un peu plus nette que `card`, teintée de l'encre : l'onglet actif se lit
    // posé sur la piste (maquette du 09/12/2026, « 0 1px 3px », à 12 %).
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  libelle: {
    flexShrink: 1,
    // Un cran au-dessus du texte courant : 15 points, mesurés sur la maquette du 09/12/2026.
    fontSize: LIBELLE,
    lineHeight: LIBELLE + spacing.xs + spacing.xxs,
  },
  count: {
    fontVariant: ['tabular-nums'],
  },
  // Collé au libellé (le `gap` du segment l'écarterait de 8) : il le qualifie.
  alerte: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.danger,
    marginLeft: -spacing.xs,
  },
});
