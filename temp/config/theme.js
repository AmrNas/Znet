// Professional Blue-Purple Gradient Theme
// Inspired by modern, calm, and ethereal gradient aesthetics
// Dark navy blue → Bright cyan → Royal blue → Vibrant magenta/fuchsia → Deep purple

export const theme = {
  // Primary Colors - Matching the gradient image
  colors: {
    // Base gradient colors (matching the image and header)
    primary: {
      darkNavy: '#050810',      // Very dark navy blue (background base - matches header)
      darkBlue: '#0A1120',      // Deep dark navy (slightly lighter - from gradient)
      royalBlue: '#2563EB',     // Rich royal blue (center/mid-tone)
      brightCyan: '#06B6D4',    // Bright cyan/light blue (top highlight)
      cyan: '#22D3EE',          // Cyan glow
      indigo: '#6366F1',        // Indigo (blue-purple bridge)
      purple: '#8B5CF6',        // Purple
      vibrantMagenta: '#EC4899', // Vibrant magenta/fuchsia (bottom wave)
      fuchsia: '#D946EF',       // Fuchsia accent
      deepPurple: '#9333EA',    // Deep purple (bottom right blend)
    },

    // Gradient combinations (smooth, flowing like the image)
    gradients: {
      // Main gradient: Very dark navy → Dark royal blue → Dark indigo → Dark purple (top to bottom flow)
      primary: ['#050810', '#1E3A8A', '#4F46E5', '#7C3AED'],
      
      // Bright accent gradient: Bright cyan → Royal blue → Purple
      accent: ['#06B6D4', '#2563EB', '#6366F1', '#8B5CF6'],
      
      // Vibrant wave gradient: Magenta → Fuchsia → Deep purple (bottom wave effect)
      vibrant: ['#EC4899', '#D946EF', '#9333EA'],
      
      // Full spectrum gradient: Very dark navy → Cyan → Royal blue → Magenta → Deep purple
      full: ['#050810', '#1E40AF', '#06B6D4', '#2563EB', '#EC4899', '#9333EA'],
      
      // Glowing cyan gradient: Dark blue → Bright cyan (top highlight)
      cyanGlow: ['#0A1120', '#06B6D4', '#22D3EE'],
      
      // Purple wave gradient: Indigo → Purple → Magenta (flowing wave)
      purpleWave: ['#6366F1', '#8B5CF6', '#EC4899'],
      
      // Deep background gradient: Very dark navy → Dark blue (subtle depth)
      deep: ['#050810', '#0A1120'],
      
      // Screen gradient: Matching header but slightly lighter for screens
      screen: ['#050810', '#0A1120', '#0F1A2E'], // Subtle gradient for screens
      
      // Card gradient: Subtle gradient for cards
      card: ['#0A1120', '#0F1A2E'],
      
      // Light accent gradient: Cyan → Purple (for buttons/cards)
      light: ['#22D3EE', '#8B5CF6'],
      
      // Warm gradient: Royal blue → Magenta (warm transition)
      warm: ['#2563EB', '#EC4899'],
      
      // Ad banner gradient: Matching theme with subtle colors from primary gradient
      adBanner: ['#050810', '#0A1120', '#1E3A8A'], // Subtle gradient matching screen theme
      adBannerInner: ['#0F1A2E', '#1E3A8A', '#4F46E5'], // Inner gradient from primary theme
    },

    // Background colors (deep and sophisticated - matching header gradient)
    background: {
      primary: '#050810',      // Very dark navy (main background - matches header)
      secondary: '#0A1120',    // Slightly lighter navy (cards/secondary - from gradient)
      tertiary: '#0F1A2E',     // Dark blue (elevated surfaces - from gradient)
      card: '#0A1120',         // Card background (from gradient)
      cardElevated: '#0F1A2E', // Elevated card (from gradient)
      modal: 'rgba(5, 8, 16, 0.95)', // Modal overlay (very dark with opacity)
      overlay: 'rgba(5, 8, 16, 0.85)', // General overlay (darker)
      
      // Screen-specific backgrounds (all matching header gradient colors)
      chat: '#0A1120',         // Chat screen background (from gradient)
      chatItem: '#0F1A2E',     // Chat conversation item (from gradient)
      chatItemUnread: 'rgba(37, 211, 102, 0.08)', // Unread chat item
      chatInput: '#0F1A2E',    // Chat input container (from gradient)
      blog: '#050810',         // Blog screen background (matches header)
      live: '#050810',         // Live screen background (matches header)
      liveCard: '#0A1120',     // Live class card (from gradient)
      account: '#050810',      // Account screen background (matches header)
      accountCard: '#0A1120',  // Account card background (from gradient)
      accountSection: '#0F1A2E', // Account section background (from gradient)
      notification: '#0A1120', // Notification item background (from gradient)
      notificationContainer: '#050810', // Notification container (matches header)
      courses: '#050810',      // Courses screen background (matches header)
      coursesCard: '#0A1120',  // Course card background (from gradient)
      coursesCardBorder: 'rgba(255, 255, 255, 0.1)', // Course card border
      coursesCardPlaceholder: 'rgba(255, 255, 255, 0.03)', // Course card placeholder
      coursesHeader: '#0A1120', // Courses header background
      coursesViewer: '#0A1120', // Course viewer background
      coursesViewerBackdrop: 'rgba(0, 0, 0, 0.85)', // Course viewer backdrop
      home: '#050810',         // Home screen background (matches header)
      homeCard: '#0A1120',     // Home card background (from gradient)
      // Post card background - Choose one option:
      // Option 1: Lighter blue-gray (more visible, better contrast)
      postCard: '#1A2338',
      // Option 2: Medium dark (subtle, from gradient)
      // postCard: '#0A1120',
      // Option 3: Darker with blue tint (darker option)
      // postCard: '#0F1A2E',
      // Option 4: Very subtle blue-gray (balanced)
      // postCard: '#141B2E',
      
      postCardImage: '#0F1A2E', // Post card image container (from gradient)
      storyCard: '#0A1120',     // Story card background (from gradient)
      storyCardMobile: '#0F1A2E', // Story card background mobile (from gradient)
      storyAvatar: '#0F1A2E',   // Story avatar background (from gradient)
      storyBorder: 'rgba(203, 213, 225, 0.25)', // Story card border (subtle)
      chatDetail: '#0A1120',   // Chat detail screen background (from gradient)
      chatDetailWeb: '#0F1A2E', // Chat detail web sidebar (from gradient)
      liveSession: '#0A1120',  // Live session screen background (from gradient)
      liveSessionControls: '#0F1A2E', // Live session controls background (from gradient)
      adBanner: '#0A1120',     // Ad banner background (from gradient)
      adLogoBg: 'rgba(255, 255, 255, 0.95)', // Ad logo background
      adLogoBorder: 'rgba(255, 255, 255, 0.4)', // Ad logo border
      adButtonBg: '#F8FAFC',   // Ad button background (white)
      adButtonBorder: 'rgba(255, 255, 255, 0.5)', // Ad button border
    },

    // Text colors (optimized for dark backgrounds)
    text: {
      primary: '#F8FAFC',      // Almost white (high contrast)
      secondary: '#E2E8F0',    // Light gray (good contrast)
      tertiary: '#CBD5E1',     // Medium gray
      muted: '#94A3B8',        // Muted gray
      disabled: '#64748B',     // Disabled text
      accent: '#22D3EE',       // Cyan accent text
      purple: '#A78BFA',       // Purple accent text
      inverse: '#0F172A',      // Dark text (for light backgrounds)
      tab: '#94A3B8',          // Tab text (inactive)
      tabActive: '#06B6D4',    // Tab text (active - cyan)
      adSubtitle: 'rgba(255, 255, 255, 0.9)', // Ad subtitle text
      adButtonText: '#9333EA', // Ad button text (purple)
    },

    // Accent colors (matching the vibrant elements in the image)
    accent: {
      success: '#10B981',      // Green
      error: '#EF4444',        // Red
      warning: '#F59E0B',      // Amber
      info: '#06B6D4',         // Bright cyan (matches image highlight)
      cyan: '#22D3EE',         // Cyan glow
      magenta: '#EC4899',      // Vibrant magenta (matches bottom wave)
      fuchsia: '#D946EF',      // Fuchsia accent
    },

    // Border colors (subtle, glowing edges)
    border: {
      default: 'rgba(148, 163, 184, 0.2)',
      light: 'rgba(148, 163, 184, 0.1)',
      medium: 'rgba(148, 163, 184, 0.3)',
      cyan: 'rgba(6, 182, 212, 0.3)',      // Cyan border (glowing effect)
      blue: 'rgba(37, 99, 235, 0.3)',      // Royal blue border
      purple: 'rgba(139, 92, 246, 0.3)',   // Purple border
      magenta: 'rgba(236, 72, 153, 0.3)',  // Magenta border (vibrant wave)
      glowing: 'rgba(34, 211, 238, 0.5)',  // Glowing cyan border
      tab: 'rgba(148, 163, 184, 0.1)',     // Tab border (inactive)
      tabActive: 'rgba(6, 182, 212, 0.3)', // Tab border (active - cyan)
    },

    // Shadow colors (matching the glowing effects)
    shadow: {
      primary: 'rgba(37, 99, 235, 0.3)',    // Royal blue shadow
      cyan: 'rgba(6, 182, 212, 0.4)',       // Bright cyan shadow (glowing)
      purple: 'rgba(139, 92, 246, 0.3)',    // Purple shadow
      magenta: 'rgba(236, 72, 153, 0.3)',   // Magenta shadow (vibrant)
      dark: 'rgba(0, 0, 0, 0.4)',           // Dark shadow
      glowing: 'rgba(34, 211, 238, 0.5)',   // Glowing cyan shadow
    },

    // Overlay colors (for depth and layering)
    overlay: {
      dark: 'rgba(5, 8, 16, 0.9)',       // Very dark navy overlay
      medium: 'rgba(5, 8, 16, 0.7)',     // Medium dark overlay
      light: 'rgba(5, 8, 16, 0.5)',      // Light dark overlay
      cyan: 'rgba(6, 182, 212, 0.1)',      // Cyan glow overlay
      purple: 'rgba(139, 92, 246, 0.1)',   // Purple glow overlay
      magenta: 'rgba(236, 72, 153, 0.1)',  // Magenta glow overlay
      blue: 'rgba(37, 99, 235, 0.1)',      // Royal blue overlay
      tab: 'rgba(6, 182, 212, 0.08)',     // Tab background (active - cyan)
      tabGradient: ['rgba(6, 182, 212, 0.15)', 'rgba(6, 182, 212, 0.05)'], // Tab gradient (active)
    },
  },

  // Typography
  typography: {
    fontFamily: {
      regular: 'Cairo_400Regular',
      semibold: 'Cairo_600SemiBold',
      bold: 'Cairo_700Bold',
    },
    sizes: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36,
    },
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    '4xl': 40,
  },

  // Border radius
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
  },

  // Common styles
  styles: {
    // Button styles with gradient effects
    button: {
      primary: {
        backgroundColor: '#6366F1',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 24,
      },
      secondary: {
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 24,
      },
      cyan: {
        backgroundColor: 'rgba(6, 182, 212, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(6, 182, 212, 0.4)',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 24,
      },
    },

    // Card styles with subtle glow
    card: {
      backgroundColor: '#0F172A',
      borderRadius: 20,
      padding: 16,
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 8,
    },

    // Input styles
    input: {
      backgroundColor: '#0F172A',
      borderWidth: 1,
      borderColor: 'rgba(148, 163, 184, 0.2)',
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 16,
      color: '#F8FAFC',
    },
  },
};

// Helper function to get gradient colors
export const getGradient = (type = 'primary') => {
  return theme.colors.gradients[type] || theme.colors.gradients.primary;
};

// Helper function to get color with opacity
export const withOpacity = (color, opacity) => {
  // Convert hex to rgba
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

// Export default
export default theme;
