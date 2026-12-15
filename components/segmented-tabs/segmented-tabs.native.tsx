import * as React from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type LayoutRectangle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '../../src/colors';
import { shadowNative } from '../../src/elevation';
import { glide } from '../../src/motion';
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
  /**
   * `marine` : posé sur le bandeau marine de myArquos (`brandBand`), sous le titre d'un onglet ou
   * d'une fiche. Piste voilée de blanc (`brandBandVeil`), 44 points comme la recherche qu'il suit,
   * libellés blancs en 13 / 600, le segment choisi blanc à l'encre du bandeau, sans ombre ; le
   * point d'`alerte` y est orange (`warning`), le rouge se perdant sur le marine. Remplace les
   * `SegmentsMarine` dessinés à la main dans myArquos (15/12/2026, ticket 1246t8z9byf).
   */
  tone?: 'default' | 'marine';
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
/** Vrai quand le téléphone demande moins d'animations (Accessibilité › Mouvement › Réduire). */
function useMoinsDAnimations() {
  const [moins, setMoins] = React.useState(false);
  React.useEffect(() => {
    let vivant = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => vivant && setMoins(v)).catch(() => {});
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', setMoins);
    return () => { vivant = false; abonnement.remove(); };
  }, []);
  return moins;
}

/*
  LE SEGMENT BLANC GLISSE (Louis, 15/12/2026, ticket 1246t8z9byf : « j'adore l'effet […] sur la
  barre de navigation en bas »). Il est dessiné une seule fois, sous les segments, et passe du
  segment quitté au segment pris au rythme de la barre du bas de myArquos (`glide` : 280 ms, sortie
  cubique). Sa place vient de la mesure de chaque segment (`onLayout`).

  - IL GLISSE SUR LE MOTEUR NATIF, ET DÈS LE TOUCHER. Mené côté JavaScript, le glissement était
    interrompu par le rendu que le choix déclenche (la liste filtrée de « Tous / Secteur / Parc »
    se redessine) et sautait à la fin : mesuré le 15/12/2026, aucune image intermédiaire. Il part
    donc avant que l'appelant ne reçoive le choix, et seule la translation est animée. La largeur
    se pose d'un coup : égale en `fit="equal"`, elle ne change pas.
  - La première mesure le pose sans mouvement, une nouvelle taille aussi : seul un changement de
    CHOIX glisse.
  - Le réglage « Réduire les animations » du téléphone coupe le mouvement.
  - Tant qu'il n'est pas mesuré, le segment courant porte son fond, comme avant.
*/
export function SegmentedTabs({ segments, value, onChange, ariaLabel, fit = 'equal', style, tone = 'default' }: SegmentedTabsProps) {
  const marine = tone === 'marine';
  const moins = useMoinsDAnimations();
  const [mesures, setMesures] = React.useState<Record<string, LayoutRectangle>>({});
  const x = React.useRef(new Animated.Value(0)).current;
  /** La place du segment courant, hors la translation : hauteur, largeur, haut. */
  const [cadre, setCadre] = React.useState<{ y: number; width: number; height: number } | null>(null);
  /** Le segment vers lequel le glissement est parti au toucher, avant que `value` ne suive. */
  const vise = React.useRef<string | null>(null);
  const dernierChoix = React.useRef<string | null>(null);

  const glisserVers = React.useCallback((m: LayoutRectangle, anime: boolean) => {
    setCadre((c) => (c && c.y === m.y && c.width === m.width && c.height === m.height ? c : { y: m.y, width: m.width, height: m.height }));
    x.stopAnimation();
    if (!anime || moins) { x.setValue(m.x); return; }
    Animated.timing(x, {
      toValue: m.x,
      duration: glide.duration,
      easing: Easing.bezier(...glide.bezier),
      useNativeDriver: true,
    }).start();
  }, [moins, x]);

  const ici = mesures[value];
  React.useEffect(() => {
    if (!ici) return;
    const change = dernierChoix.current !== null && dernierChoix.current !== value;
    dernierChoix.current = value;
    // Déjà parti au toucher (vers ce segment, ou vers un autre touché juste après) : ne pas le relancer.
    if (change && vise.current !== null) { if (vise.current === value) vise.current = null; return; }
    glisserVers(ici, change);
  }, [value, ici, glisserVers]);

  const choisir = (id: string) => {
    const m = mesures[id];
    if (id !== value && m && cadre) {
      vise.current = id;
      glisserVers(m, true);
      // Le choix part à l'image suivante : le glissement est lancé avant le rendu qu'il déclenche.
      requestAnimationFrame(() => onChange(id));
      return;
    }
    onChange(id);
  };

  const mesurer = (id: string, l: LayoutRectangle) => {
    setMesures((m) => {
      const a = m[id];
      if (a && a.x === l.x && a.y === l.y && a.width === l.width && a.height === l.height) return m;
      return { ...m, [id]: l };
    });
  };

  return (
    <View accessibilityRole="tablist" accessibilityLabel={ariaLabel} style={[styles.piste, marine && marineStyles.piste, style]}>
      {cadre ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.segmentActif,
            styles.glissant,
            marine && marineStyles.actif,
            { left: 0, top: cadre.y, width: cadre.width, height: cadre.height, transform: [{ translateX: x }] },
          ]}
        />
      ) : null}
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
            onPress={() => choisir(segment.id)}
            onLayout={(e) => mesurer(segment.id, e.nativeEvent.layout)}
            style={[
              styles.segment,
              fit === 'content' ? styles.segmentAuContenu : styles.segmentEgal,
              marine && marineStyles.segment,
              actif && !cadre && styles.segmentActif,
              actif && !cadre && marine && marineStyles.actif,
            ]}
          >
            <Text
              variant={marine ? 'description' : 'small'}
              tone={actif ? 'text' : marine ? 'onDark' : 'muted'}
              numberOfLines={1}
              /* Sur le marine, quatre ou cinq onglets tiennent sur un téléphone : le libellé y
                 rétrécit d'au plus 15 %, comme le faisaient les `SegmentsMarine` d'avant. */
              adjustsFontSizeToFit={marine}
              minimumFontScale={marine ? 0.85 : undefined}
              /*
                **Plus d'`adjustsFontSizeToFit`.** Il réduisait le libellé
                bien en deçà des 85 % annoncés quand la piste était étroite —
                « Équipements » devenait illisible à côté de « Relevés » sur
                la carte de myArquos, mesuré le 22/09/2026. Un libellé qui ne
                tient pas se coupe : c'est visible, donc corrigeable. Un
                libellé qui rétrécit en silence ne l'est pas.
              */
              style={marine
                ? [marineStyles.libelle, actif && marineStyles.libelleActif]
                : [styles.libelle, { fontWeight: actif ? '600' : '500' }]}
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
            {segment.alerte ? <View style={[styles.alerte, marine && marineStyles.alerte]} /> : null}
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
    // Au-dessus du segment blanc qui glisse : sur Android, l'élévation décide de l'ordre, pas la
    // place dans l'arbre. Sans fond, un segment ne dessine aucune ombre.
    elevation: 2,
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
  // Le segment blanc qui glisse : posé en absolu, à la place et à la taille du segment courant.
  glissant: {
    position: 'absolute',
    borderRadius: radius.lg - spacing.xxs,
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

// Sur le bandeau marine de myArquos (`tone="marine"`), les cotes des `SegmentsMarine` du 13/12/2026.
const marineStyles = StyleSheet.create({
  piste: {
    backgroundColor: colors.brandBandVeil,
    // 44 points avec sa marge : la hauteur de la recherche marine qu'il suit (un doigt).
    minHeight: spacing['3xl'] + spacing.xs,
    padding: spacing.xxs,
    gap: 0,
  },
  segment: {
    minHeight: 0,
    paddingVertical: 0,
    gap: spacing.xs,
  },
  // Le segment choisi est blanc, sans ombre : découpé dans le bandeau.
  actif: {
    backgroundColor: colors.textOnDark,
    shadowOpacity: 0,
    elevation: 0,
  },
  libelle: {
    flexShrink: 1,
    // `Text` en tire la famille DM Sans 600.
    fontWeight: '600',
    color: colors.textOnDark,
  },
  libelleActif: {
    color: colors.brandBand,
  },
  alerte: {
    width: spacing.xs + spacing.xxs,
    height: spacing.xs + spacing.xxs,
    backgroundColor: colors.warning,
    marginLeft: 0,
  },
});
