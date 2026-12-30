import * as React from 'react';
import { AccessibilityInfo, Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import { colors } from '../../src/colors';
import { BLINK, EYES, EYE_R, EYE_Y, SEARCH, STILL_PATH } from './geometry';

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

export interface FaceProps {
  /** Côté en points. Défaut 24. */
  size?: number;
  /** L'assistant travaille : il cherche des yeux. */
  thinking?: boolean;
  /** Immobile, dans la couleur donnée. Réservé aux barres de navigation. */
  still?: boolean;
  /** La couleur du visage immobile. */
  color?: string;
  /** Sur un fond bleu : le rond en blanc, les yeux en bleu. */
  inverse?: boolean;
  /** Ce qui est annoncé au lecteur d'écran. Vide, le dessin est décoratif. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function Face({ size = 24, thinking = false, still = false, inverse = false, color = colors.text, label, style }: FaceProps) {
  const immobile = useMoinsDeMouvement() || still;
  const clin = useBoucle(BLINK.duration, !immobile);
  const recherche = useBoucle(SEARCH.duration, thinking && !immobile);
  const u = size / 24;
  const vers = (valeurs: readonly number[]) =>
    recherche.interpolate({ inputRange: [...SEARCH.at], outputRange: valeurs.map((v) => v * u) });
  const cherche = thinking && !immobile;
  return (
    <View
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: still ? undefined : inverse ? colors.textOnDark : colors.primary }, style]}
      {...(label
        ? { accessible: true, accessibilityRole: thinking ? 'progressbar' as const : 'image' as const, accessibilityLabel: label }
        : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })}
    >
      {still ? <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={STILL_PATH} fill={color} fillRule="evenodd" /></Svg> : <Animated.View style={{ width: size, height: size, transform: cherche ? [{ translateX: vers(SEARCH.x) }, { translateY: vers(SEARCH.y) }] : [] }}>
        {EYES.map((x) => (
          <Animated.View
            key={x}
            style={{
              position: 'absolute', left: (x - EYE_R) * u, top: (EYE_Y - EYE_R) * u, width: EYE_R * 2 * u, height: EYE_R * 2 * u,
              borderRadius: EYE_R * u, backgroundColor: inverse ? colors.primary : colors.textOnDark,
              transform: [{ scaleY: clin.interpolate({ inputRange: [...BLINK.at], outputRange: [...BLINK.open] }) }],
            }}
          />
        ))}
      </Animated.View>}
    </View>
  );
}
