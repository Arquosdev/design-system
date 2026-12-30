import * as React from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle,
} from 'react-native';

import { colors } from '../../src/colors';
import { touchHeight } from '../../src/control';
import { radius } from '../../src/radius';
import { spacing } from '../../src/spacing';
import { typography } from '../../src/typography';
import { Text } from '../text/text.native';
import { InfoTipBubble, InfoTipButton, useInfoTip } from '../info-tip/info-tip.native';
import { debordTactile } from '../button/button.logic';
import { Button } from '../button/button.native';
import { Input } from '../input/input.native';
import { numberDraft, numberKeys, readDraft, sameValue, SAVE_FAILED, type InPlaceSave } from '../in-place/in-place.logic';
import {
  isEmpty as estVideLogique,
  valueText,
  editLabel,
  emptyText,
  SAVE_TEXT,
  STATUS_TEXT,
  type FieldKind,
  type FieldOption,
  type FieldSave,
  type FieldStatus,
} from './field-row.logic';

export interface FieldRowProps {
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
  kind?: FieldKind;
  options?: readonly FieldOption[];
  /**
   * Enregistre la correction ; absent = lecture seule. Rendre une PROMESSE : les boutons se grisent
   * jusqu'à sa réponse, et un texte rendu est le REFUS, dit sous le champ qui garde la saisie.
   */
  onSave?: (v: string | string[]) => InPlaceSave;
  /**
   * La valeur MÈNE quelque part : une adresse ouvre Plans, un téléphone
   * compose, un email écrit.
   *
   * **Mobile seulement, et c'est la nature du support.** Sur le web, ce serait
   * un lien — la valeur porterait un `href` et le navigateur ferait le reste.
   * React Native n'a pas de lien : c'est l'appelant qui ouvre l'URL, donc le
   * composant a besoin de savoir que la valeur agit pour la peindre comme
   * telle. `onSave` et `onPress` s'excluent : une valeur qui mène ailleurs ne
   * s'édite pas sur place.
   */
  onPress?: () => void;
  status?: FieldStatus;
  save?: FieldSave;
  /**
   * L'aide du champ : une icône à droite du libellé, qui ouvre au toucher une bulle sombre
   * sous la ligne (ticket 1246t8z94wh). Jamais une phrase grise sous la valeur.
   */
  info?: string;
  readOnly?: boolean;
  /** Dernière ligne d'un groupe : pas de filet en bas. */
  last?: boolean;
  style?: StyleProp<ViewStyle>;
}

const STATUS_TINT: Record<FieldStatus, { fond: string; encre: string }> = {
  filled: { fond: colors.successBg, encre: colors.onSuccessBg },
  missing: { fond: colors.dangerBg, encre: colors.onDangerBg },
  to_check: { fond: colors.warningBg, encre: colors.onWarningBg },
};

const SAVE_TINT: Record<FieldSave, string> = {
  saving: colors.textMuted,
  ok: colors.success,
  error: colors.danger,
};

/**
 * Une ligne « libellé → valeur », éditable sur place.
 *
 * **Deux divergences avec le web, et la première est structurelle.** Là-bas, la
 * colonne du libellé fait 190 px fixes ; ici elle prend 40 % d'une largeur de
 * téléphone, bornée à 150 — 190 sur un écran de 393 points ne laisserait pas de
 * quoi lire une adresse. La valeur passe à la ligne dans sa colonne plutôt que
 * de pousser le libellé.
 *
 * Et l'édition s'ouvre au TOUCHER, sans survol pour l'annoncer : le
 * soulignement pointillé porte donc seul le signal « ceci se corrige », ce qui
 * lui donne plus de poids qu'en web. Une valeur non éditable ne le porte pas.
 *
 * **Une seule façon de corriger, celle du web** (Louis, 30/12/2026, ticket 1246t8zc08c) : rien ne
 * bouge dans la page, « Enregistrer » puis « Annuler » à chaque fois, jamais d'enregistrement en
 * quittant le champ. Au doigt, la saisie monte dans un panneau au-dessus du clavier : posée sur la
 * ligne, elle finirait dessous, et ses boutons ne se toucheraient pas hors de la ligne sur Android.
 *
 * `multi` n'a pas d'éditeur natif : la valeur se lit, la correction se fait
 * ailleurs. À écrire le jour où un écran mobile en a besoin.
 */
export function FieldRow({
  label,
  value,
  display,
  kind = 'text',
  options = [],
  onSave,
  onPress,
  status,
  save,
  info,
  readOnly = false,
  last = false,
  style,
}: FieldRowProps) {
  const editable = !!onSave && !onPress && !readOnly && kind !== 'multi';
  const [enSaisie, setEnSaisie] = React.useState(false);
  const aide = useInfoTip();
  const vide = estVideLogique(value);
  // Ce que la ligne montre et annonce ; l'éditeur, lui, part de la valeur brute.
  // Vide et corrigible : « Ajouter », comme sur le web (1246t8z8h34).
  const lu = vide ? emptyText(editable) : display ? display : valueText(value);

  const ouvrir = () => { if (editable) setEnSaisie(true); };

  return (
    <View style={[!last && styles.filet, style]}>
    <View style={styles.ligne}>
      <View style={styles.libelle}>
        <Text variant="small" tone="muted" style={styles.libelleTexte}>
          {label}
        </Text>
        {info ? <InfoTipButton label={label} text={info} open={aide.ouverte} onToggle={aide.basculer} /> : null}
      </View>

      <View style={styles.colonneValeur}>
          <View style={styles.lecture}>
            <Pressable
              onPress={onPress ?? ouvrir}
              disabled={!editable && !onPress}
              accessibilityRole={editable || onPress ? 'button' : undefined}
              accessibilityLabel={
                onPress
                  ? `${label} : ${lu}, ouvrir`
                  : editable
                    ? editLabel(label, vide ? '' : lu)
                    : undefined
              }
              // Une ligne de texte se touche sur 44 points, sans grandir la ligne.
              hitSlop={{ top: DEBORD_VALEUR, bottom: DEBORD_VALEUR }}
              style={styles.zoneValeur}
            >
              <Text
                variant="small"
                tone={onPress ? 'primary' : vide ? 'muted' : 'text'}
                style={[
                  styles.value,
                  editable && styles.editable,
                  editable && { borderBottomColor: vide ? colors.border : colors.textSubtle },
                ]}
              >
                {lu}
              </Text>
            </Pressable>

            {status ? (
              <View style={[styles.pastille, { backgroundColor: STATUS_TINT[status].fond }]}>
                <Text variant="caption" style={{ color: STATUS_TINT[status].encre, fontWeight: '600' }}>
                  {STATUS_TEXT[status]}
                </Text>
              </View>
            ) : null}

            {save ? (
              <Text variant="caption" style={{ color: SAVE_TINT[save], fontWeight: '700' }}>
                {SAVE_TEXT[save]}
              </Text>
            ) : null}
          </View>
      </View>
    </View>
    {enSaisie && onSave ? (
      <Saisie label={label} value={value} kind={kind} options={options} onSave={onSave} onFermer={() => setEnSaisie(false)} />
    ) : null}
    {info ? <InfoTipBubble text={info} open={aide.ouverte} onClose={aide.fermer} style={styles.bulle} /> : null}
    </View>
  );
}

/** La correction : le champ et ses deux boutons, au-dessus du clavier. La page derrière ne bouge pas. */
function Saisie({ label, value, kind, options, onSave, onFermer }: {
  label: string;
  value: string | string[] | null;
  kind: FieldKind;
  options: readonly FieldOption[];
  onSave: (v: string | string[]) => InPlaceSave;
  onFermer: () => void;
}) {
  const [depart] = React.useState(() => {
    const brut = estVideLogique(value) ? '' : valueText(value);
    if (kind === 'choice') return options.find((o) => o.value === brut || o.label === brut)?.value ?? brut;
    return kind === 'number' ? numberDraft(brut) : brut;
  });
  const [saisie, setSaisie] = React.useState(depart);
  const [refus, setRefus] = React.useState<string | null>(null);
  const [envoi, setEnvoi] = React.useState(false);
  const inchange = sameValue(saisie, depart);

  const enregistrer = async () => {
    if (envoi) return;
    if (inchange) { onFermer(); return; }
    const lu = kind === 'multi' ? { value: saisie, refusal: null } : readDraft(kind, saisie);
    if (lu.refusal) { setRefus(lu.refusal); return; }
    setRefus(null);
    setEnvoi(true);
    try {
      const r = await onSave(lu.value);
      if (typeof r === 'string') { setRefus(r || null); setEnvoi(false); return; }
      onFermer();
    } catch {
      setRefus(SAVE_FAILED);
      setEnvoi(false);
    }
  };
  const annuler = () => { if (!envoi) onFermer(); };
  const changer = (v: string) => { setSaisie(v); setRefus(null); };

  return (
    // Le bouton retour d'Android annule, comme Échap sur le web.
    <Modal transparent animationType="fade" onRequestClose={annuler}>
      <KeyboardAvoidingView style={styles.fond} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Toucher à côté ferme une saisie intacte, et garde celle qu'on a commencée. */}
        <Pressable style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no" onPress={() => { if (inchange) annuler(); }} />
        <View style={styles.panneau} accessibilityViewIsModal>
          <Text variant="small" tone="muted">{label}</Text>
          {kind === 'choice' ? (
            <ScrollView style={styles.liste} keyboardShouldPersistTaps="handled">
              {options.map((o) => {
                const retenu = o.value === saisie;
                return (
                  <Pressable
                    key={o.value}
                    disabled={envoi}
                    onPress={() => changer(o.value)}
                    // Un choix parmi d'autres : le lecteur d'écran dit lequel est retenu.
                    accessibilityRole="radio"
                    accessibilityState={{ checked: retenu }}
                    style={({ pressed }) => [styles.option, retenu && styles.optionRetenue, pressed && styles.optionPressee]}
                  >
                    <Text variant="body" tone={retenu ? 'primary' : 'text'}>{o.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <Input
              autoFocus
              value={saisie}
              editable={!envoi}
              invalid={Boolean(refus)}
              onChangeText={(t) => changer(kind === 'number' ? numberKeys(t) : t)}
              onSubmitEditing={() => void enregistrer()}
              submitBehavior="submit"
              returnKeyType="done"
              keyboardType={kind === 'number' ? 'numbers-and-punctuation' : kind === 'email' ? 'email-address' : 'default'}
              autoCapitalize={kind === 'email' ? 'none' : undefined}
              autoCorrect={kind === 'email' ? false : undefined}
              textContentType={kind === 'email' ? 'emailAddress' : undefined}
              accessibilityLabel={label}
            />
          )}
          {refus ? <Text variant="caption" style={styles.refus} accessibilityLiveRegion="polite">{refus}</Text> : null}
          <View style={styles.boutons}>
            <Button style={styles.bouton} disabled={envoi} onPress={() => void enregistrer()}>Enregistrer</Button>
            <Button style={styles.bouton} variant="outline" disabled={envoi} onPress={annuler}>Annuler</Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const DEBORD_VALEUR = debordTactile(typography.small.lineHeight);

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  filet: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  libelle: {
    width: '40%',
    maxWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  libelleTexte: {
    flexShrink: 1,
  },
  bulle: {
    marginTop: 0,
    marginBottom: spacing.sm,
  },
  colonneValeur: {
    flex: 1,
    minWidth: 0,
  },
  lecture: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  zoneValeur: {
    flexShrink: 1,
  },
  value: {
    fontWeight: '500',
  },
  // Le soulignement pointillé : LE signal « cette valeur se corrige ». Sans
  // survol pour l'annoncer, il porte seul cette information sur mobile.
  editable: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    paddingBottom: 1,
  },
  pastille: {
    borderRadius: radius.control,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  fond: {
    flex: 1,
    justifyContent: 'flex-end',
    // L'encre du texte à 40 % : la page se devine derrière, sans se lire.
    backgroundColor: `${colors.text}66`,
  },
  panneau: {
    gap: spacing.md,
    padding: spacing.base,
    paddingBottom: spacing.xl,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  liste: {
    maxHeight: 320,
  },
  refus: {
    color: colors.danger,
  },
  boutons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bouton: {
    flex: 1,
  },
  option: {
    // 44 points : la cible tactile d'un choix.
    minHeight: touchHeight.md,
    justifyContent: 'center',
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  optionRetenue: {
    backgroundColor: colors.infoBg,
  },
  optionPressee: {
    backgroundColor: colors.bgMuted,
  },
});
