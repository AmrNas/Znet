/**
 * Modern Button Component with Smooth Animations
 * زر عصري مع أنيميشنات سلسة
 */
import React from 'react';
import {
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  TextStyle,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getShadow } from '../../theme/shadows';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const isDisabled = disabled || loading;
  const scale = useSharedValue(1);

  // Button press animation - أنيميشن الضغط على الزر
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isDisabled) {
      scale.value = withSpring(0.95, {
        damping: 15,
        stiffness: 150,
      });
    }
  };

  const handlePressOut = () => {
    if (!isDisabled) {
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
    }
  };

  if (variant === 'primary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[styles.button, style, isDisabled && styles.disabled, animatedStyle]}
      >
        <LinearGradient
          colors={colors.gradients.secondary as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.primaryButton, styles.gradient]}
        >
          {loading ? (
            <ActivityIndicator color={colors.textOnPrimary} />
          ) : (
            <>
              {icon && <>{icon}</>}
              <Text variant="medium" style={[styles.primaryText, textStyle]}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  if (variant === 'secondary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[styles.button, styles.secondaryButton, style, isDisabled && styles.disabled, animatedStyle]}
      >
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            {icon && <>{icon}</>}
            <Text variant="medium" style={[styles.secondaryText, textStyle]}>{title}</Text>
          </>
        )}
      </AnimatedPressable>
    );
  }

  if (variant === 'success') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[styles.button, style, isDisabled && styles.disabled, animatedStyle]}
      >
        <LinearGradient
          colors={colors.gradients.success as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.primaryButton, styles.gradient]}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              {icon && <>{icon}</>}
              <Text variant="medium" style={[styles.primaryText, textStyle]}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  if (variant === 'danger') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[styles.button, style, isDisabled && styles.disabled, animatedStyle]}
      >
        <View style={[styles.primaryButton, styles.gradient, { backgroundColor: colors.error }]}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              {icon && <>{icon}</>}
              <Text variant="medium" style={[styles.primaryText, textStyle]}>{title}</Text>
            </>
          )}
        </View>
      </AnimatedPressable>
    );
  }

  // Outline variant
  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[styles.button, styles.outlineButton, style, isDisabled && styles.disabled, animatedStyle]}
    >
      {loading ? (
        <ActivityIndicator color={colors.secondary} />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text variant="medium" style={[styles.outlineText, textStyle]}>{title}</Text>
        </>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.base,    // 12px
    overflow: 'hidden',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,                    // 8px
    width: '100%',
  },
  primaryButton: {
    paddingVertical: spacing.md,        // 12px
    paddingHorizontal: spacing.lg,      // 20px
    ...getShadow('sm'),
  },
  secondaryButton: {
    backgroundColor: colors.white,
    paddingVertical: spacing.md,        // 12px
    paddingHorizontal: spacing.lg,      // 20px
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,                    // 8px
    borderWidth: 1,
    borderColor: colors.border,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.secondary,
    paddingVertical: spacing.md,        // 12px
    paddingHorizontal: spacing.lg,      // 20px
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,                    // 8px
  },
  disabled: {
    opacity: 0.5,
  },
  primaryText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.white,
    lineHeight: 20,
  },
  secondaryText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 20,
  },
  outlineText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
    lineHeight: 20,
  },
});

