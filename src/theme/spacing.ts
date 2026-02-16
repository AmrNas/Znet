/**
 * Professional Spacing System
 * Based on 4px baseline grid for perfect harmony
 */

// ==================== SPACING SCALE ====================
export const spacing = {
  none: 0,
  xxs: 2,         // 2px - Minimal spacing
  xs: 4,          // 4px - Extra small
  sm: 8,          // 8px - Small
  md: 12,         // 12px - Medium
  base: 16,       // 16px - Base spacing (most common)
  lg: 20,         // 20px - Large
  xl: 24,         // 24px - Extra large
  xxl: 32,        // 32px - Double extra large
  xxxl: 40,       // 40px - Triple extra large
  huge: 48,       // 48px - Huge spacing
  massive: 64,    // 64px - Massive spacing
};

// ==================== BORDER RADIUS ====================
export const borderRadius = {
  none: 0,
  xs: 4,          // 4px - Extra small
  sm: 8,          // 8px - Small (buttons, inputs)
  md: 10,         // 10px - Medium (cards)
  base: 12,       // 12px - Base radius
  lg: 16,         // 16px - Large (modals)
  xl: 20,         // 20px - Extra large
  xxl: 24,        // 24px - Double extra large
  xxxl: 32,       // 32px - Triple extra large
  full: 9999,     // Full circle/pill shape
  mobile: 35,     // Mobile frame border radius (legacy)
};

// ==================== ICON SIZES ====================
export const iconSizes = {
  xxs: 12,        // 12px - Extra extra small
  xs: 16,         // 16px - Extra small
  sm: 20,         // 20px - Small
  md: 24,         // 24px - Medium (most common)
  lg: 32,         // 32px - Large
  xl: 40,         // 40px - Extra large
  xxl: 48,        // 48px - Double extra large
  xxxl: 64,       // 64px - Triple extra large
  huge: 80,       // 80px - Huge icons
};

// ==================== ELEVATION / SHADOW HEIGHTS ====================
export const elevation = {
  none: 0,
  xs: 1,          // Subtle elevation
  sm: 2,          // Small elevation (cards)
  md: 4,          // Medium elevation (buttons)
  lg: 8,          // Large elevation (dialogs)
  xl: 16,         // Extra large elevation (modals)
  xxl: 24,        // Double extra large elevation
};

// ==================== CONTAINER SIZES ====================
export const containerSizes = {
  xs: 320,        // Extra small container
  sm: 480,        // Small container
  md: 640,        // Medium container
  lg: 800,        // Large container
  xl: 1024,       // Extra large container
  xxl: 1280,      // Double extra large container
  full: '100%',   // Full width
};

// ==================== HIT SLOP (Touch Target) ====================
export const hitSlop = {
  xs: { top: 4, bottom: 4, left: 4, right: 4 },
  sm: { top: 8, bottom: 8, left: 8, right: 8 },
  md: { top: 12, bottom: 12, left: 12, right: 12 },
  lg: { top: 16, bottom: 16, left: 16, right: 16 },
};

// ==================== OPACITY LEVELS ====================
export const opacity = {
  disabled: 0.38,
  hint: 0.54,
  secondary: 0.6,
  active: 0.87,
  full: 1,
};

// ==================== Z-INDEX LAYERS ====================
export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  backdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  notification: 1080,
  max: 9999,
};

