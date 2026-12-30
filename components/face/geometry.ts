// Le visage de l'assistant : un rond, deux yeux, ni bouche ni pupille (Louis, 30/12/2026). La géométrie
// vit ici, une fois, dans une grille de 24 : le web la rend en `svg`, le téléphone en vues.

export const EYES = [8.3, 15.7] as const;
export const EYE_Y = 11.4;
export const EYE_R = 2.6;

/*
  Le visage en ICÔNE, aux mesures de Phosphor : un cercle au trait, son intérieur à 20 %, deux yeux pleins, dans la couleur
  de ses voisines (Louis, 30/12/2026 : « il te faut une icône en 2 tons aussi, sinon ça tranche »).
*/
export const GLYPH = { ring: 9, stroke: 1.5, tone: 0.2, eyes: [8.8, 15.2], eyeY: 11.5, eyeR: 1.8 } as const;
/** Ce que Phosphor compte dans une grille de 256, ramené à la nôtre. */
export const FROM_256 = 24 / 256;
const eye = (x: number) => `M${x - GLYPH.eyeR} ${GLYPH.eyeY}a${GLYPH.eyeR} ${GLYPH.eyeR} 0 1 0 ${GLYPH.eyeR * 2} 0a${GLYPH.eyeR} ${GLYPH.eyeR} 0 1 0 ${-GLYPH.eyeR * 2} 0`;
/** L'icône pleine (`active`, un onglet ouvert) : un rond percé de deux yeux (`evenodd`). */
export const FILLED_PATH = `M2.25 12a9.75 9.75 0 1 0 19.5 0a9.75 9.75 0 1 0 -19.5 0${GLYPH.eyes.map(eye).join('')}`;

/** Il cligne toutes les 5,2 s : ouverts, fermés un instant, rouverts. */
export const BLINK = { duration: 5200, at: [0, 0.93, 0.955, 0.97, 1], open: [1, 1, 0.08, 0.08, 1] } as const;

/** Il réfléchit : il cherche des yeux, en haut à gauche, en haut à droite, puis devant lui. */
export const SEARCH = {
  duration: 2600,
  at: [0, 0.22, 0.38, 0.6, 0.76, 0.88, 1],
  x: [-2.4, -2.4, 2.4, 2.4, 0, 0, -2.4],
  y: [-1.8, -1.8, -1.8, -1.8, 1.6, 1.6, -1.8],
} as const;
