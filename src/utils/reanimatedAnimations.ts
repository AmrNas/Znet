/**
 * Reanimated Animation Utilities - Fast & Smooth Animations
 * أنيميشنات سريعة وسلسة باستخدام react-native-reanimated
 */
import { withTiming, withSpring, Easing, SharedValue, interpolate } from 'react-native-reanimated';

/**
 * Animation Configs - إعدادات الأنيميشن
 */
export const ANIMATION_CONFIG = {
  // Timing animations - أنيميشنات التوقيت
  fast: {
    duration: 200,
    easing: Easing.out(Easing.cubic),
  },
  normal: {
    duration: 300,
    easing: Easing.out(Easing.cubic),
  },
  slow: {
    duration: 400,
    easing: Easing.out(Easing.cubic),
  },
  // Spring animations - أنيميشنات الربيع
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  springBouncy: {
    damping: 10,
    stiffness: 100,
    mass: 1,
  },
  springGentle: {
    damping: 20,
    stiffness: 90,
    mass: 1,
  },
};

/**
 * Fade in animation - أنيميشن الظهور التدريجي
 */
export const fadeIn = (value: SharedValue<number>, duration: number = 300) => {
  'worklet';
  value.value = withTiming(1, {
    duration,
    easing: Easing.out(Easing.cubic),
  });
};

/**
 * Fade out animation - أنيميشن الاختفاء التدريجي
 */
export const fadeOut = (value: SharedValue<number>, duration: number = 200) => {
  'worklet';
  value.value = withTiming(0, {
    duration,
    easing: Easing.in(Easing.cubic),
  });
};

/**
 * Scale animation with spring - أنيميشن التكبير/التصغير
 */
export const scaleIn = (value: SharedValue<number>, toValue: number = 1) => {
  'worklet';
  value.value = withSpring(toValue, ANIMATION_CONFIG.spring);
};

/**
 * Scale out animation - أنيميشن التصغير
 */
export const scaleOut = (value: SharedValue<number>) => {
  'worklet';
  value.value = withSpring(0.95, ANIMATION_CONFIG.spring);
};

/**
 * Slide up animation - أنيميشن الانزلاق للأعلى
 */
export const slideUp = (value: SharedValue<number>, distance: number = 20) => {
  'worklet';
  value.value = withSpring(0, {
    ...ANIMATION_CONFIG.spring,
  });
};

/**
 * Slide down animation - أنيميشن الانزلاق للأسفل
 */
export const slideDown = (value: SharedValue<number>, distance: number = 20) => {
  'worklet';
  value.value = withSpring(distance, {
    ...ANIMATION_CONFIG.spring,
  });
};

/**
 * Button press scale - أنيميشن الضغط على الأزرار
 */
export const buttonPressIn = (value: SharedValue<number>) => {
  'worklet';
  value.value = withSpring(0.95, ANIMATION_CONFIG.springBouncy);
};

export const buttonPressOut = (value: SharedValue<number>) => {
  'worklet';
  value.value = withSpring(1, ANIMATION_CONFIG.spring);
};

/**
 * Modal slide up - أنيميشن فتح المودال
 */
export const modalSlideUp = (value: SharedValue<number>) => {
  'worklet';
  value.value = withSpring(0, ANIMATION_CONFIG.springGentle);
};

/**
 * Modal slide down - أنيميشن إغلاق المودال
 */
export const modalSlideDown = (value: SharedValue<number>) => {
  'worklet';
  value.value = withTiming(1, {
    duration: 250,
    easing: Easing.in(Easing.cubic),
  });
};

/**
 * Interpolate opacity - تحويل القيمة للشفافية
 */
export const interpolateOpacity = (value: SharedValue<number>) => {
  'worklet';
  return interpolate(value.value, [0, 1], [0, 1], 'clamp');
};

/**
 * Interpolate scale - تحويل القيمة للتكبير
 */
export const interpolateScale = (value: SharedValue<number>, from: number = 0.9, to: number = 1) => {
  'worklet';
  return interpolate(value.value, [0, 1], [from, to], 'clamp');
};

/**
 * Interpolate translate Y - تحويل القيمة للانزلاق
 */
export const interpolateTranslateY = (value: SharedValue<number>, distance: number = 20) => {
  'worklet';
  return interpolate(value.value, [0, 1], [distance, 0], 'clamp');
};

