/**
 * Modern Input Component - Based on Template Design
 */
import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getShadow } from '../../theme/shadows';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  description?: string;
  containerStyle?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  description,
  containerStyle,
  leftIcon,
  rightIcon,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text variant="medium" style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          error && styles.inputContainerError,
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.textLight}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {description && !error && (
        <Text variant="regular" style={styles.descriptionText}>{description}</Text>
      )}
      {error && <Text variant="regular" style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,         // 16px
  },
  label: {
    fontSize: 13,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 18,
    marginBottom: spacing.sm,           // 8px
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    borderRadius: borderRadius.base,    // 12px
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.base,    // 16px
    minHeight: 48,
  },
  inputContainerFocused: {
    backgroundColor: colors.white,
    borderColor: colors.secondary,
    borderWidth: 1.5,
  },
  inputContainerError: {
    borderColor: colors.error,
    borderWidth: 1.5,
    backgroundColor: colors.errorBg,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.text,
    lineHeight: 20,
    textAlign: 'right', // RTL support
  },
  leftIcon: {
    marginEnd: spacing.sm,              // 8px
  },
  rightIcon: {
    marginStart: spacing.sm,            // 8px
  },
  descriptionText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 16,
    marginTop: spacing.xs,              // 4px
  },
  errorText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.error,
    lineHeight: 16,
    marginTop: spacing.xs,              // 4px
  },
});

