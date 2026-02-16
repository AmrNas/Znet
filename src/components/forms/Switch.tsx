/**
 * Switch Component - Toggle switch with consistent styling
 */
import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface SwitchProps {
  label: string;
  value: boolean;
  onToggle: (value: boolean) => void;
  description?: string;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({
  label,
  value,
  onToggle,
  description,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, disabled && styles.disabled]}
      onPress={() => !disabled && onToggle(!value)}
      activeOpacity={0.7}
      disabled={disabled}
    >
      <View style={styles.labelContainer}>
        <Text variant="medium" style={styles.label}>{label}</Text>
        {description && (
          <Text variant="regular" style={styles.description}>{description}</Text>
        )}
      </View>
      <View style={[styles.switch, value && styles.switchOn, disabled && styles.switchDisabled]}>
        <View style={[styles.switchThumb, value ? styles.switchThumbRight : styles.switchThumbLeft]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,        // 12px
    marginBottom: spacing.md,           // 12px
  },
  disabled: {
    opacity: 0.5,
  },
  labelContainer: {
    flex: 1,
    marginEnd: spacing.md,              // 12px
  },
  label: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 20,
  },
  description: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 16,
    marginTop: spacing.xs,              // 4px
  },
  switch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    justifyContent: 'center',
    padding: 2,
  },
  switchOn: {
    backgroundColor: colors.secondary,
  },
  switchDisabled: {
    opacity: 0.5,
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  switchThumbLeft: {
    alignSelf: 'flex-start',
  },
  switchThumbRight: {
    alignSelf: 'flex-end',
  },
});

