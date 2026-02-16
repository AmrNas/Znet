/**
 * Stat Card Component - For displaying statistics with smooth animations
 * بطاقة إحصائية موحدة مع أنيميشنات سلسة
 */
import React, { useMemo, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, I18nManager, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../common/Text';
import { MarqueeText } from '../common/MarqueeText';
import { colors, spacing, typography, borderRadius } from '../../theme';

interface StatCardProps {
  icon: string;
  title: string;
  value: string | number;
  label?: string;
  currencySymbol?: string; // رمز العملة (مثل $, SP, ل.س)
  variant?: 'default' | 'success' | 'warning' | 'error';
  style?: ViewStyle;
  index?: number;
  layout?: 'vertical' | 'horizontal';
  flat?: boolean;
}

const StatCardComponent: React.FC<StatCardProps> = ({
  icon,
  title,
  value,
  label,
  currencySymbol,
  variant = 'default',
  style,
  index = 0,
  layout = 'vertical',
  flat = false,
}) => {
  const variantColor = useMemo(() => {
    switch (variant) {
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'error':
        return colors.error;
      default:
        return colors.secondary;
    }
  }, [variant]);

  const formattedValue = useMemo(() => {
    // Format numbers in English (en-US) locale
    return typeof value === 'number' ? new Intl.NumberFormat('en-US').format(value) : value;
  }, [value]);

  // Reanimated values
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(15);
  const scale = useSharedValue(0.95);

  // Animation function
  const startAnimation = () => {
    'worklet';
    opacity.value = 0;
    translateY.value = 15;
    scale.value = 0.95;

    const delay = index * 50;

    opacity.value = withDelay(delay, withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    }));
    translateY.value = withDelay(delay, withSpring(0, {
      damping: 18,
      stiffness: 200,
    }));
    scale.value = withDelay(delay, withSpring(1, {
      damping: 15,
      stiffness: 180,
    }));
  };

  // Animate on screen focus
  useFocusEffect(
    React.useCallback(() => {
      startAnimation();
    }, [value])
  );

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const isHorizontal = layout === 'horizontal';

  return (
    <Animated.View style={[
      styles.cardWrapper,
      !flat && styles.shadow,
      animatedStyle,
      style
    ]}>
      <View style={[styles.card, isHorizontal && styles.horizontalCard]}>
        {isHorizontal ? (
          <View style={styles.contentRow}>
            {/* Horizontal Layout: Icon + Title vs Value */}
            <View style={styles.leftGroup}>
              <View style={[styles.iconContainer, styles.smallIconContainer, { backgroundColor: variantColor + '15' }]}>
                <Text style={styles.icon}>{icon}</Text>
              </View>
              <Text style={styles.horizontalTitle} numberOfLines={1}>{title}</Text>
            </View>

            <View style={styles.valueWithSymbol}>
              <Text variant="bold" style={[styles.horizontalValueText, { color: variantColor }]} numberOfLines={1}>
                {formattedValue}
              </Text>
              {currencySymbol && (
                <Text variant="bold" style={[styles.currencySymbol, styles.smallCurrencySymbol, { color: variantColor }]}>
                  {currencySymbol}
                </Text>
              )}
            </View>
          </View>
        ) : (
          <>
            {/* Original Vertical Layout (Dashboard) */}
            <MarqueeText text={title} textStyle={styles.title} />

            <View style={styles.valueRow}>
              <View style={[styles.iconContainer, { backgroundColor: variantColor + '15' }]}>
                <Text style={styles.icon}>{icon}</Text>
              </View>
              <View style={styles.valueContainer}>
                <View style={styles.valueWithSymbol}>
                  <Text variant="bold" style={[styles.valueText, { color: variantColor }]} numberOfLines={1}>
                    {formattedValue}
                  </Text>
                  {currencySymbol && (
                    <Text variant="bold" style={[styles.currencySymbol, { color: variantColor }]}>
                      {currencySymbol}
                    </Text>
                  )}
                </View>
                {label && (
                  <View style={styles.labelWrapper}>
                    <MarqueeText
                      text={label}
                      textStyle={[styles.label, { color: variantColor }]}
                    />
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </View>
    </Animated.View>
  );
};

export const StatCard = React.memo(StatCardComponent);

const styles = StyleSheet.create({
  cardWrapper: {
    borderRadius: borderRadius.base,
    overflow: 'hidden',
  },
  shadow: {
    overflow: 'visible',
    ...Platform.select({
      ios: {
        shadowColor: colors.text,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  card: {
    height: 105,
    borderRadius: borderRadius.base,
    padding: spacing.base,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderWidth: 1,
    borderColor: colors.border + '40',
    justifyContent: 'space-between',
  },
  horizontalCard: {
    height: '100%',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  leftGroup: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
    lineHeight: 18,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  horizontalTitle: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
    flexShrink: 1,
  },
  valueRow: {
    flexDirection: I18nManager.isRTL ? 'row' : 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  smallIconContainer: {
    width: 36,
    height: 36,
  },
  icon: {
    fontSize: 24,
  },
  valueContainer: {
    flex: 1,
    minWidth: 0,
    alignItems: I18nManager.isRTL ? 'flex-end' : 'flex-start',
    justifyContent: 'center',
  },
  valueWithSymbol: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  valueText: {
    fontSize: 28,
    fontFamily: typography.fontFamily.bold,
    lineHeight: 32,
    flexShrink: 1,
  },
  horizontalValueText: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    lineHeight: 24,
  },
  currencySymbol: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    lineHeight: 24,
    opacity: 0.8,
  },
  smallCurrencySymbol: {
    fontSize: 14,
    lineHeight: 18,
  },
  labelWrapper: {
    width: '100%',
    marginTop: spacing.xs,
    maxWidth: '100%',
  },
  label: {
    fontSize: 15,
    fontFamily: typography.fontFamily.medium,
    lineHeight: 20,
  },
});

