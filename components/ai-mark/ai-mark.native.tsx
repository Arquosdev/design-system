import * as React from 'react';

import { Face, type FaceProps } from '../face/face.native';

/* La marque de l'assistant, là où il parle : son visage, qui cherche des yeux pendant qu'il travaille. */
const TAILLES = { sm: 20, md: 28, lg: 40 } as const;

export interface AiMarkProps extends Omit<FaceProps, 'size' | 'still'> {
  /** `sm` (20) dans une ligne de texte, `md` (28) en tête d'une réponse, `lg` (40) sur un accueil. */
  size?: keyof typeof TAILLES;
}

export const AiMark = ({ size = 'md', ...props }: AiMarkProps) => <Face size={TAILLES[size]} still={size !== 'lg'} {...props} />;
