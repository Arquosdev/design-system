// Le visage de l'assistant : un rond, deux yeux, ni bouche ni pupille (Louis, 30/12/2026). La géométrie
// vit ici, une fois, dans une grille de 24 : le web la rend en `svg`, le téléphone en vues.

export const EYES = [8.3, 15.7] as const;
export const EYE_Y = 11.4;
export const EYE_R = 2.6;

const eye = (x: number) => `M${(x - EYE_R).toFixed(1)} ${EYE_Y}a${EYE_R} ${EYE_R} 0 1 0 ${EYE_R * 2} 0a${EYE_R} ${EYE_R} 0 1 0 ${-EYE_R * 2} 0`;
/** Le visage d'une barre de navigation : un rond percé de deux yeux, dans la couleur des icônes voisines (`evenodd`). */
export const STILL_PATH = `M0 12a12 12 0 1 0 24 0a12 12 0 1 0 -24 0${EYES.map(eye).join('')}`;

/** Il cligne toutes les 5,2 s : ouverts, fermés un instant, rouverts. */
export const BLINK = { duration: 5200, at: [0, 0.93, 0.955, 0.97, 1], open: [1, 1, 0.08, 0.08, 1] } as const;

/** Il réfléchit : il cherche des yeux, en haut à gauche, en haut à droite, puis devant lui. */
export const SEARCH = {
  duration: 2600,
  at: [0, 0.22, 0.38, 0.6, 0.76, 0.88, 1],
  x: [-2.4, -2.4, 2.4, 2.4, 0, 0, -2.4],
  y: [-1.8, -1.8, -1.8, -1.8, 1.6, 1.6, -1.8],
} as const;
