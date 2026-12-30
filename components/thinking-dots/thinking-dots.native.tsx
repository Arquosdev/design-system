import * as React from 'react';

import { iconSize } from '../../src/icons';
import { Face, type FaceProps } from '../face/face.native';

/* L'assistant RÉFLÉCHIT : son visage, qui cherche des yeux (Louis, 30/12/2026 ; des points auparavant, d'où le nom). */
export interface ThinkingDotsProps extends Omit<FaceProps, 'size' | 'thinking' | 'still'> {
  /** Échelon de `iconSize`. Défaut `md` (18). */
  size?: keyof typeof iconSize;
}

// Sous 16, deux yeux ne se lisent plus.
export const ThinkingDots = ({ size = 'md', ...props }: ThinkingDotsProps) => <Face size={Math.max(16, iconSize[size])} thinking {...props} />;
