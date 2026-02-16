/**
 * Professional Theme System - Main Export
 * Centralized design tokens for consistent UI
 */

// ==================== INDIVIDUAL EXPORTS ====================
export { colors } from './colors';
export { 
  spacing, 
  borderRadius, 
  iconSizes,
  elevation,
  containerSizes,
  hitSlop,
  opacity,
  zIndex,
} from './spacing';
export { typography } from './typography';
export { 
  getShadow, 
  shadowLevels, 
  componentShadows,
  getColoredShadow,
  brandShadows,
} from './shadows';
export {
  duration,
  easing,
  animations,
  springConfig,
  timingConfig,
  stagger,
} from './animations';

// ==================== IMPORTS ====================
import { colors } from './colors';
import { 
  spacing, 
  borderRadius, 
  iconSizes,
  elevation,
  containerSizes,
  hitSlop,
  opacity,
  zIndex,
} from './spacing';
import { typography } from './typography';
import { 
  getShadow, 
  shadowLevels, 
  componentShadows,
  getColoredShadow,
  brandShadows,
} from './shadows';
import {
  duration,
  easing,
  animations,
  springConfig,
  timingConfig,
  stagger,
} from './animations';

// ==================== UNIFIED THEME OBJECT ====================
export const theme = {
  // Core design tokens
  colors,
  spacing,
  borderRadius,
  iconSizes,
  typography,
  
  // Advanced features
  elevation,
  containerSizes,
  hitSlop,
  opacity,
  zIndex,
  
  // Shadows
  shadows: {
    get: getShadow,
    levels: shadowLevels,
    components: componentShadows,
    colored: getColoredShadow,
    brand: brandShadows,
  },
  
  // Animations
  animations: {
    duration,
    easing,
    presets: animations,
    spring: springConfig,
    timing: timingConfig,
    stagger,
  },
};

export type Theme = typeof theme;

