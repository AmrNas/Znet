/**
 * Loading Spinner Component - Elegant Minimal Design
 */
import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { ScreenContainer } from './ScreenContainer';
import { Text } from './Text';
import { colors, spacing, typography } from '../../theme';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = colors.secondary,
  fullScreen = false,
  message,
}) => {
  // Three bouncing dots animation
  const dot1Y = useSharedValue(0);
  const dot2Y = useSharedValue(0);
  const dot3Y = useSharedValue(0);

  useEffect(() => {
    const bounceAnimation = (delay: number) => 
      withDelay(delay, withRepeat(
        withSequence(
          withTiming(-12, { duration: 300, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.in(Easing.ease) })
        ),
        -1,
        false
      ));

    dot1Y.value = bounceAnimation(0);
    dot2Y.value = bounceAnimation(150);
    dot3Y.value = bounceAnimation(300);
  }, []);

  const dot1Style = useAnimatedStyle(() => ({
    transform: [{ translateY: dot1Y.value }],
  }));

  const dot2Style = useAnimatedStyle(() => ({
    transform: [{ translateY: dot2Y.value }],
  }));

  const dot3Style = useAnimatedStyle(() => ({
    transform: [{ translateY: dot3Y.value }],
  }));

  const dotSize = size === 'large' ? 12 : 8;

  const DotsSpinner = () => (
    <View style={styles.dotsContainer}>
      <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color }, dot1Style]} />
      <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color, opacity: 0.7 }, dot2Style]} />
      <Animated.View style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: color, opacity: 0.4 }, dot3Style]} />
    </View>
  );

  if (fullScreen) {
    return (
      <ScreenContainer>
        <View style={styles.fullScreen}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <DotsSpinner />
          {message ? (
            <Text variant="medium" style={styles.loadingText}>{message}</Text>
          ) : (
            <Text variant="medium" style={styles.loadingText}>جاري التحميل</Text>
          )}
        </View>
      </ScreenContainer>
    );
  }

  return (
    <View style={styles.container}>
      <DotsSpinner />
      {message && <Text variant="regular" style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 30,
  },
  dot: {
    borderRadius: 6,
  },
  message: {
    marginTop: spacing.md,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  loadingText: {
    marginTop: spacing.lg,
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.medium,
  },
});

