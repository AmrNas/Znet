/**
 * Status Badge Component - For status indicators
 * شارة حالة موحدة
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../common/Text';
import { colors, spacing, typography } from '../../theme';

interface StatusBadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  color,
  backgroundColor,
  style,
}) => {
  const badgeColor = color || colors.secondary;
  const badgeBg = backgroundColor || badgeColor + '20';

  return (
    <View style={[styles.container, { backgroundColor: badgeBg }, style]}>
      <Text variant="medium" style={[styles.label, { color: badgeColor }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
  },
});

