/**
 * Stat Card Component - For displaying statistics
 * بطاقة إحصائية موحدة
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, I18nManager, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../common/Text';
import { Card } from '../common/Card';
import { colors, spacing, typography } from '../../theme';

interface StatCardProps {
  icon: string;
  title: string;
  value: string | number;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  style?: ViewStyle;
}

const StatCardComponent: React.FC<StatCardProps> = ({
  icon,
  title,
  value,
  label,
  variant = 'default',
  style,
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
    return typeof value === 'number' ? value.toLocaleString() : value;
  }, [value]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
        style,
      ]}
    >
      <Card style={styles.card} withGradient>
        <View style={styles.header}>
          <View style={styles.content}>
            <Text variant="regular" style={styles.title}>{title}</Text>
            <Text variant="bold" style={[styles.value, { color: variantColor }]}>
              {formattedValue}
            </Text>
            {label && <Text variant="regular" style={styles.label}>{label}</Text>}
          </View>
          <LinearGradient
            colors={[variantColor, variantColor + 'DD']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconContainer}
          >
            <Text style={styles.icon}>{icon}</Text>
          </LinearGradient>
        </View>
      </Card>
    </Animated.View>
  );
};

export const StatCard = React.memo(StatCardComponent);

const styles = StyleSheet.create({
  card: {
    minHeight: 140,
  },
  header: {
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: I18nManager.isRTL ? 0 : spacing.md,
    marginRight: I18nManager.isRTL ? spacing.md : 0,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  value: {
    fontSize: typography.fontSize.xxxl * 1.2,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.xs,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
});

