/**
 * Typography System
 * Using Tajawal font family from @expo-google-fonts/tajawal
 */
export const typography = {
  fontFamily: {
    regular: 'Tajawal-Regular',
    medium: 'Tajawal-Medium',
    bold: 'Tajawal-Bold',
    // Fallback for web and systems without Tajawal
    default: "'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  
  // Default font family for all text
  defaultFontFamily: 'Tajawal-Regular',
  
  fontSize: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 15,
    xl: 16,
    xxl: 18,
    xxxl: 20,
  },
  
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

