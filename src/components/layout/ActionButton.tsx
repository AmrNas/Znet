/**
 * Action Button Component - Professional action button for headers
 * زر إجراء احترافي للاستخدام في Headers
 */
import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Platform } from 'react-native';
import { Text } from '../common/Text';
import { Button } from '../common/Button';
import { colors, spacing, typography, borderRadius } from '../../theme';

interface ActionButtonProps {
  title?: string;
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
  // Compact mode: circular + button for headers
  if (compact) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.compactButton, style]}
        activeOpacity={0.7}
      >
        <Text style={styles.plusIcon}>+</Text>
      </TouchableOpacity>
    );
  }

  // Icon-only button (no title)
  if (icon && !title) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.iconButton,
          variant === 'primary' && styles.iconButtonPrimary,
          variant === 'secondary' && styles.iconButtonSecondary,
          variant === 'outline' && styles.iconButtonOutline,
          style,
        ]}
        activeOpacity={0.7}
      >
        <Text style={styles.iconButtonText}>{icon}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <Button
      title={title || ''}
      onPress={onPress}
      variant={variant}
      icon={icon ? <Text style={styles.buttonIcon}>{icon}</Text> : undefined}
      style={[styles.button, style].filter(Boolean) as ViewStyle[]}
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.secondary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  plusIcon: {
    fontSize: 22,
    fontWeight: '300',
    color: colors.white,
    marginTop: -1,
  },
  buttonIcon: {
    fontSize: 16,
  },
  iconButton: {
    width: 50,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  iconButtonPrimary: {
    backgroundColor: colors.secondary,
  },
  iconButtonSecondary: {
    backgroundColor: colors.primary,
  },
  iconButtonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconButtonText: {
    fontSize: 20,
    opacity: 0.9,
  },
});

