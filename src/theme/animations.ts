/**
 * Professional Animation System
 * Consistent timing and easing functions
 */

// ==================== ANIMATION DURATIONS ====================
export const duration = {
  instant: 0,
  fastest: 100,
  faster: 150,
  fast: 200,
  normal: 300,
  slow: 400,
  slower: 500,
  slowest: 600,
};

// ==================== EASING FUNCTIONS ====================
/**
 * Standard easing curves for different animation types
 * Based on Material Design and iOS Human Interface Guidelines
 */
export const easing = {
  // Linear
  linear: 'linear',
  
  // Standard curves
  standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)',
  decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
  
  // Ease curves
  ease: 'ease',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  
  // Custom curves
  smooth: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  elastic: 'cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  
  // Spring-like
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  springGentle: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
};

// ==================== ANIMATION PRESETS ====================
/**
 * Ready-to-use animation configurations
 */
export const animations = {
  // Fade animations
  fadeIn: {
    duration: duration.normal,
    easing: easing.easeOut,
  },
  fadeOut: {
    duration: duration.fast,
    easing: easing.easeIn,
  },
  
  // Scale animations
  scaleIn: {
    duration: duration.normal,
    easing: easing.spring,
  },
  scaleOut: {
    duration: duration.fast,
    easing: easing.easeIn,
  },
  
  // Slide animations
  slideIn: {
    duration: duration.normal,
    easing: easing.decelerate,
  },
  slideOut: {
    duration: duration.fast,
    easing: easing.accelerate,
  },
  
  // Button press
  buttonPress: {
    duration: duration.fastest,
    easing: easing.standard,
  },
  
  // Modal animations
  modalEnter: {
    duration: duration.normal,
    easing: easing.decelerate,
  },
  modalExit: {
    duration: duration.fast,
    easing: easing.accelerate,
  },
  
  // Loading animations
  loading: {
    duration: duration.slower,
    easing: easing.linear,
  },
  
  // Bounce effect
  bounce: {
    duration: duration.slow,
    easing: easing.bounce,
  },
  
  // Smooth transition
  smooth: {
    duration: duration.normal,
    easing: easing.smooth,
  },
};

// ==================== SPRING CONFIGS ====================
/**
 * Spring animation configurations for React Native Animated
 */
export const springConfig = {
  // Gentle spring
  gentle: {
    tension: 120,
    friction: 14,
    mass: 1,
  },
  
  // Default spring
  default: {
    tension: 180,
    friction: 12,
    mass: 1,
  },
  
  // Bouncy spring
  bouncy: {
    tension: 200,
    friction: 7,
    mass: 1,
  },
  
  // Stiff spring
  stiff: {
    tension: 300,
    friction: 20,
    mass: 1,
  },
  
  // Slow spring
  slow: {
    tension: 100,
    friction: 20,
    mass: 1,
  },
};

// ==================== TIMING CONFIGS ====================
/**
 * Timing animation configurations for React Native Animated
 */
export const timingConfig = {
  fast: {
    duration: duration.fast,
    useNativeDriver: true,
  },
  normal: {
    duration: duration.normal,
    useNativeDriver: true,
  },
  slow: {
    duration: duration.slow,
    useNativeDriver: true,
  },
};

// ==================== TRANSITION DELAYS ====================
/**
 * Stagger delays for sequential animations
 */
export const stagger = {
  xxs: 25,
  xs: 50,
  sm: 75,
  md: 100,
  lg: 150,
  xl: 200,
};

