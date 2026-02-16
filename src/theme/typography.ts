/**
 * Professional Typography System
 * Using Tajawal font family from @expo-google-fonts/tajawal
 * Optimized for Arabic and bilingual interfaces
 */

// ==================== FONT FAMILIES ====================
export const typography = {
  fontFamily: {
    regular: 'Tajawal-Regular',
    medium: 'Tajawal-Medium',
    bold: 'Tajawal-Bold',
    light: 'Tajawal-Light',
    extraBold: 'Tajawal-ExtraBold',
    // Fallback for web and systems without Tajawal
    default: "'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  
  // Default font family for all text
  defaultFontFamily: 'Tajawal-Regular',
  
  // ==================== FONT SIZES ====================
  fontSize: {
    xxs: 10,        // 10px - Extra extra small (captions, labels)
    xs: 11,         // 11px - Extra small (metadata)
    sm: 12,         // 12px - Small (secondary text)
    md: 13,         // 13px - Medium (tertiary text)
    base: 14,       // 14px - Base size (body text)
    lg: 15,         // 15px - Large (emphasized text)
    xl: 16,         // 16px - Extra large (subheadings)
    xxl: 18,        // 18px - Double extra large (headings)
    xxxl: 20,       // 20px - Triple extra large (page titles)
    h6: 20,         // Heading 6
    h5: 24,         // Heading 5
    h4: 28,         // Heading 4
    h3: 32,         // Heading 3
    h2: 36,         // Heading 2
    h1: 40,         // Heading 1
    display: 48,    // Display text
  },
  
  // ==================== FONT WEIGHTS ====================
  fontWeight: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // ==================== LINE HEIGHTS ====================
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  
  // ==================== LETTER SPACING ====================
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.25,
    wider: 0.5,
    widest: 1,
  },
  
  // ==================== TEXT STYLES (Presets) ====================
  // Ready-to-use text style presets
  // Note: lineHeight in React Native must be absolute (px), not relative
  presets: {
    // Display styles
    display: {
      fontSize: 48,
      fontFamily: 'Tajawal-Bold',
      lineHeight: 58,
      letterSpacing: -0.5,
    },
    
    // Heading styles
    h1: {
      fontSize: 32,
      fontFamily: 'Tajawal-Bold',
      lineHeight: 40,
    },
    h2: {
      fontSize: 26,
      fontFamily: 'Tajawal-Bold',
      lineHeight: 34,
    },
    h3: {
      fontSize: 22,
      fontFamily: 'Tajawal-Bold',
      lineHeight: 30,
    },
    h4: {
      fontSize: 20,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 28,
    },
    h5: {
      fontSize: 18,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 26,
    },
    h6: {
      fontSize: 16,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 24,
    },
    
    // Body text styles
    bodyLarge: {
      fontSize: 16,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 24,
    },
    body: {
      fontSize: 14,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 22,
    },
    bodySmall: {
      fontSize: 12,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 18,
    },
    
    // Special text styles
    button: {
      fontSize: 15,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 22,
    },
    buttonLarge: {
      fontSize: 16,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 24,
    },
    caption: {
      fontSize: 12,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 18,
    },
    overline: {
      fontSize: 11,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 16,
    },
    label: {
      fontSize: 13,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 20,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 22,
    },
    
    // Input styles
    input: {
      fontSize: 15,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 22,
    },
    inputLabel: {
      fontSize: 13,
      fontFamily: 'Tajawal-Medium',
      lineHeight: 20,
    },
    
    // Metadata styles
    metadata: {
      fontSize: 11,
      fontFamily: 'Tajawal-Regular',
      lineHeight: 16,
    },
  },
};

