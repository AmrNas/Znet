/**
 * Action Button Component - Quick action button
 * زر إجراء سريع للاستخدام في Headers
 */
import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../common/Text';
import { Button } from '../common/Button';
import { colors, spacing, typography, borderRadius } from '../../theme';

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  icon?: string;
  style?: ViewStyle;
  compact?: boolean;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  style,
  compact = false,
}) => {
  if (compact) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.compactButton, style]}
        activeOpacity={0.7}
      >
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text variant="medium" style={[styles.compactText, variant === 'primary' && styles.compactTextPrimary]}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <Button
      title={title}
      onPress={onPress}
      variant={variant}
      icon={icon ? <Text style={styles.buttonIcon}>{icon}</Text> : undefined}
      style={[styles.button, style]}
    />
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 40,
  },
  compactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.secondary,
    minHeight: 40,
    gap: spacing.xs,
  },
  compactText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.semibold,
    color: colors.light,
  },
  compactTextPrimary: {
    color: colors.light,
  },
  icon: {
    fontSize: 16,
    marginLeft: spacing.xs,
  },
  buttonIcon: {
    fontSize: 16,
  },
});

