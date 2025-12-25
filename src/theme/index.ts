/**
 * Theme Export
 */
export { colors } from './colors';
export { spacing, borderRadius, iconSizes } from './spacing';
export { typography } from './typography';

import { colors } from './colors';
import { spacing, borderRadius, iconSizes } from './spacing';
import { typography } from './typography';

export const theme = {
  colors,
  spacing,
  borderRadius,
  iconSizes,
  typography,
};

export type Theme = typeof theme;

