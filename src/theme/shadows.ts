/**
 * Professional Shadow System
 * Platform-specific elevation and shadow presets
 */
import { Platform, ViewStyle } from 'react-native';
import { colors } from './colors';

// ==================== SHADOW PRESETS ====================
/**
 * Get platform-specific shadow styles
 * iOS uses shadowColor, shadowOffset, shadowOpacity, shadowRadius
 * Android uses elevation
 */
export const getShadow = (level: keyof typeof shadowLevels): ViewStyle => {
  const shadow = shadowLevels[level];
  
  if (Platform.OS === 'ios') {
    return {
      shadowColor: shadow.color,
      shadowOffset: shadow.offset,
      shadowOpacity: shadow.opacity,
      shadowRadius: shadow.radius,
    };
  }
  
  // Android
  return {
    elevation: shadow.elevation,
  };
};

// ==================== SHADOW LEVELS ====================
export const shadowLevels = {
  none: {
    color: colors.shadows.xs,
    offset: { width: 0, height: 0 },
    opacity: 0,
    radius: 0,
    elevation: 0,
  },
  xs: {
    color: colors.shadows.xs,
    offset: { width: 0, height: 1 },
    opacity: 0.18,
    radius: 1,
    elevation: 1,
  },
  sm: {
    color: colors.shadows.sm,
    offset: { width: 0, height: 2 },
    opacity: 0.2,
    radius: 3,
    elevation: 2,
  },
  md: {
    color: colors.shadows.md,
    offset: { width: 0, height: 4 },
    opacity: 0.22,
    radius: 5,
    elevation: 4,
  },
  lg: {
    color: colors.shadows.lg,
    offset: { width: 0, height: 6 },
    opacity: 0.25,
    radius: 8,
    elevation: 8,
  },
  xl: {
    color: colors.shadows.xl,
    offset: { width: 0, height: 10 },
    opacity: 0.28,
    radius: 12,
    elevation: 12,
  },
  xxl: {
    color: colors.shadows.xl,
    offset: { width: 0, height: 15 },
    opacity: 0.3,
    radius: 16,
    elevation: 16,
  },
};

// ==================== COMPONENT-SPECIFIC SHADOWS ====================
export const componentShadows = {
  card: getShadow('sm'),
  button: getShadow('xs'),
  buttonHover: getShadow('md'),
  modal: getShadow('xl'),
  dropdown: getShadow('lg'),
  fab: getShadow('lg'),
  bottomSheet: getShadow('xxl'),
  appBar: getShadow('sm'),
};

// ==================== COLORED SHADOWS ====================
/**
 * Get colored shadow for brand elements
 */
export const getColoredShadow = (color: string, intensity: 'light' | 'medium' | 'strong' = 'medium'): ViewStyle => {
  const opacityMap = {
    light: 0.15,
    medium: 0.25,
    strong: 0.35,
  };
  
  if (Platform.OS === 'ios') {
    return {
      shadowColor: color,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: opacityMap[intensity],
      shadowRadius: 8,
    };
  }
  
  return {
    elevation: 6,
  };
};

// ==================== PRESET COLORED SHADOWS ====================
export const brandShadows = {
  primary: getColoredShadow(colors.primary, 'medium'),
  primaryLight: getColoredShadow(colors.primary, 'light'),
  primaryStrong: getColoredShadow(colors.primary, 'strong'),
  
  secondary: getColoredShadow(colors.secondary, 'medium'),
  secondaryLight: getColoredShadow(colors.secondary, 'light'),
  secondaryStrong: getColoredShadow(colors.secondary, 'strong'),
  
  success: getColoredShadow(colors.success, 'medium'),
  error: getColoredShadow(colors.error, 'medium'),
  warning: getColoredShadow(colors.warning, 'medium'),
};

