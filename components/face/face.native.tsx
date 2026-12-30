import * as React from 'react';
import { AccessibilityInfo, Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { Circle, Path, Svg } from 'react-native-svg';

import { colors } from '../../src/colors';
import { BLINK, EYES, EYE_R, EYE_Y, FILLED_PATH, FROM_256, GLYPH, SEARCH } from './geometry';

/*
  Le visage de l'assistant, sur le téléphone (voir face.web.tsx) : il cligne, et cherche des yeux quand il réfléchit. Il n'y
  a pas de souris à suivre. Des vues et non `react-native-svg` : leur mouvement tourne sur le fil NATIF, et continue donc
  pendant que JavaScript prépare la réponse.
*/

function useMoinsDeMouvement() {
  const [moins, setMoins] = React.useState(false);
  React.useEffect(() => {
    let vivant = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => vivant && setMoins(v)).catch(() => {});
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', setMoins);
    return () => { vivant = false; abonnement.remove(); };
  }, []);
  return moins;
}

/** Une valeur qui va de 0 à 1 en boucle, tant que `actif`. */
function useBoucle(duration: number, actif: boolean) {
  const [valeur] = React.useState(() => new Animated.Value(0));
  React.useEffect(() => {
    if (!actif) return;
    const boucle = Animated.loop(Animated.timing(valeur, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }));
    boucle.start();
    return () => { boucle.stop(); valeur.setValue(0); };
  }, [actif, duration, valeur]);
  return valeur;
}

/** Les deux yeux : ils clignent, et cherchent quand l'assistant réfléchit. */
function Eyes({ size, xs, y, r, color, immobile, thinking = false }: { size: number; xs: readonly number[]; y: number; r: number; color: string; immobile: boolean; thinking?: boolean }) {
  const cherche = thinking && !immobile;
  const clin = useBoucle(BLINK.duration, !immobile);
  const recherche = useBoucle(SEARCH.duration, cherche);
  const u = size / 24;
  const vers = (valeurs: readonly number[]) =>
    recherche.interpolate({ inputRange: [...SEARCH.at], outputRange: valeurs.map((v) => v * u) });
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, transform: cherche ? [{ translateX: vers(SEARCH.x) }, { translateY: vers(SEARCH.y) }] : [] }}>
      {xs.map((x) => (
        <Animated.View
          key={x}
          style={{
            position: 'absolute', left: (x - r) * u, top: (y - r) * u, width: r * 2 * u, height: r * 2 * u, borderRadius: r * u, backgroundColor: color,
            transform: [{ scaleY: clin.interpolate({ inputRange: [...BLINK.at], outputRange: [...BLINK.open] }) }],
          }}
        />
      ))}
    </Animated.View>
  );
}

const annonce = (label?: string, thinking = false) => (label
  ? { accessible: true, accessibilityRole: thinking ? 'progressbar' as const : 'image' as const, accessibilityLabel: label }
  : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const });

export interface FaceProps {
  /** Côté en points. Défaut 24. */
  size?: number;
  /** L'assistant travaille : il cherche des yeux. */
  thinking?: boolean;
  /** Immobile tant qu'il ne réfléchit pas : un petit visage, à côté d'un texte. */
  still?: boolean;
  /** Ce qui est annoncé au lecteur d'écran. Vide, le dessin est décoratif. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** L'icône `aiAssist`. Interne au design system : un écran prend `Icon role="aiAssist"`. */
export function FaceGlyph({ size = 18, color = colors.text, filled = false, still = true, strokeWidth = 0, label, style }: { size?: number; color?: string; filled?: boolean; still?: boolean; strokeWidth?: number; label?: string; style?: StyleProp<ViewStyle> }) {
  const immobile = useMoinsDeMouvement() || still || filled;
  return (
    <View style={[{ width: size, height: size }, style]} {...annonce(label)}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {filled ? <Path d={FILLED_PATH} fill={color} fillRule="evenodd" /> : (
          <>
            <Circle cx={12} cy={12} r={GLYPH.ring} fill={color} opacity={GLYPH.tone} />
            <Circle cx={12} cy={12} r={GLYPH.ring} fill="none" stroke={color} strokeWidth={GLYPH.stroke + strokeWidth * FROM_256} />
          </>
        )}
      </Svg>
      {filled ? null : <Eyes size={size} xs={GLYPH.eyes} y={GLYPH.eyeY} r={GLYPH.eyeR} color={color} immobile={immobile} />}
    </View>
  );
}

export function Face({ size = 24, thinking = false, still = false, label, style }: FaceProps) {
  const moins = useMoinsDeMouvement();
  const immobile = moins || (still && !thinking);
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }, style]} {...annonce(label, thinking)}>
      <Eyes size={size} xs={EYES} y={EYE_Y} r={EYE_R} color={colors.textOnDark} immobile={immobile} thinking={thinking} />
    </View>
  );
}
