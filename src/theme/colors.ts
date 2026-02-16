/**
 * Professional Theme Colors - Enhanced Design System
 * Based on Template Design with modern improvements
 */

// ==================== PRIMARY PALETTE ====================
export const colors = {
  // Main Brand Colors
  primary: '#103545',           // Deep Navy - Primary brand color
  primaryLight: '#1a4a61',      // Lighter shade for hover states
  primaryDark: '#0a1e29',       // Darker shade for emphasis
  
  secondary: '#2995bc',         // Vibrant Teal - Secondary brand color
  secondaryLight: '#3ba5cc',    // Lighter shade
  secondaryDark: '#1e7a9c',     // Darker shade
  
  accent: '#e0dfe5',            // Soft Gray - Accent color
  accentLight: '#f0eff5',       // Very light accent
  accentDark: '#c8d6e5',        // Darker accent
  
  // ==================== SEMANTIC COLORS ====================
  success: '#27ae60',           // Green - Success states
  successLight: '#2ecc71',      // Lighter green
  successDark: '#229954',       // Darker green
  successBg: 'rgba(39, 174, 96, 0.08)',  // Success background
  
  error: '#e74c3c',             // Red - Error states
  errorLight: '#ec7063',        // Lighter red
  errorDark: '#c0392b',         // Darker red
  errorBg: 'rgba(231, 76, 60, 0.08)',    // Error background
  
  warning: '#f39c12',           // Orange - Warning states
  warningLight: '#f5b041',      // Lighter orange
  warningDark: '#d68910',       // Darker orange
  warningBg: 'rgba(243, 156, 18, 0.08)', // Warning background
  
  info: '#3498db',              // Blue - Info states
  infoLight: '#5dade2',         // Lighter blue
  infoDark: '#2874a6',          // Darker blue
  infoBg: 'rgba(52, 152, 219, 0.08)',    // Info background
  
  // ==================== NEUTRAL COLORS ====================
  white: '#ffffff',             // Pure white
  black: '#000000',             // Pure black
  
  // Grays (100-900 scale)
  gray50: '#fafafa',
  gray100: '#f5f5f5',
  gray200: '#eeeeee',
  gray300: '#e0e0e0',
  gray400: '#bdbdbd',
  gray500: '#9e9e9e',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  
  // ==================== BACKGROUND COLORS ====================
  background: '#e0dfe5',        // Main app background
  backgroundLight: '#f0eff5',   // Lighter background
  backgroundDark: '#c8d6e5',    // Darker background
  
  surface: '#ffffff',           // Surface color (cards, modals)
  surfaceElevated: '#ffffff',   // Elevated surface
  
  cardBackground: '#ffffff',    // Card background
  modalBackground: '#ffffff',   // Modal background
  inputBackground: '#f8f9fa',   // Input field background
  
  // ==================== TEXT COLORS ====================
  text: '#103545',              // Primary text
  textSecondary: '#5a6c7d',     // Secondary text (improved contrast)
  textTertiary: '#8a9ba8',      // Tertiary text
  textLight: '#a0aec0',         // Light text
  textDisabled: '#cbd5e0',      // Disabled text
  textOnPrimary: '#ffffff',     // Text on primary color
  textOnSecondary: '#ffffff',   // Text on secondary color
  
  // ==================== BORDER COLORS ====================
  border: '#e0e7ef',            // Default border
  borderLight: '#f0f4f8',       // Light border
  borderDark: '#cbd5e0',        // Dark border
  borderFocus: '#2995bc',       // Focused border
  
  divider: 'rgba(16, 53, 69, 0.08)',  // Divider lines
  
  // ==================== OVERLAY COLORS ====================
  overlay: 'rgba(0, 0, 0, 0.5)',      // Modal overlay
  overlayLight: 'rgba(0, 0, 0, 0.3)', // Light overlay
  overlayDark: 'rgba(0, 0, 0, 0.7)',  // Dark overlay
  
  // ==================== GRADIENT COLORS ====================
  gradients: {
    primary: ['#103545', '#1a4a61'],
    secondary: ['#2995bc', '#1e7a9c'],
    success: ['#27ae60', '#229954'],
    error: ['#e74c3c', '#c0392b'],
    background: ['#e0dfe5', '#c8d6e5'],
    card: ['#ffffff', '#f8f9fa'],
    ocean: ['#2995bc', '#103545'],
    sunset: ['#f39c12', '#e74c3c'],
  },
  
  // ==================== SHADOW COLORS ====================
  shadows: {
    xs: 'rgba(16, 53, 69, 0.04)',
    sm: 'rgba(16, 53, 69, 0.08)',
    md: 'rgba(16, 53, 69, 0.12)',
    lg: 'rgba(16, 53, 69, 0.16)',
    xl: 'rgba(16, 53, 69, 0.20)',
    primary: 'rgba(16, 53, 69, 0.25)',
    secondary: 'rgba(41, 149, 188, 0.25)',
    colored: 'rgba(41, 149, 188, 0.3)',
  },
  
  // ==================== STATUS COLORS ====================
  status: {
    online: '#27ae60',
    offline: '#95a5a6',
    away: '#f39c12',
    busy: '#e74c3c',
  },
  
  // ==================== CHART COLORS ====================
  chart: {
    primary: '#2995bc',
    secondary: '#27ae60',
    tertiary: '#f39c12',
    quaternary: '#e74c3c',
    quinary: '#3498db',
    senary: '#9b59b6',
  },
};

// ==================== LEGACY SUPPORT ====================
// Keep old properties for backward compatibility (added directly to colors object)
// @ts-ignore - Adding legacy properties for backward compatibility
colors.light = colors.white;
// @ts-ignore
colors.dark = colors.primaryDark;
// @ts-ignore
colors.backgroundGradient = colors.gradients.background;
// @ts-ignore
colors.secondaryGradient = colors.gradients.secondary;
// @ts-ignore
colors.cardGradient = colors.gradients.card;
// @ts-ignore
colors.shadowLight = colors.shadows.sm;
// @ts-ignore
colors.shadowMedium = colors.shadows.md;
// @ts-ignore
colors.shadowDark = colors.shadows.lg;
// @ts-ignore
colors.shadowSecondary = colors.shadows.secondary;

export type Colors = typeof colors & {
  light: string;
  dark: string;
  backgroundGradient: string[];
  secondaryGradient: string[];
  cardGradient: string[];
  shadowLight: string;
  shadowMedium: string;
  shadowDark: string;
  shadowSecondary: string;
};

