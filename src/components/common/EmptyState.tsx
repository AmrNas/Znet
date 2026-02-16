/**
 * Empty State Component - Professional empty state with icon container
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors, spacing, typography, borderRadius } from '../../theme';

interface EmptyStateProps {
  icon?: string | React.ReactNode;
  title: string;
  message?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message, action }) => {
  const iconElement = typeof icon === 'string' ? (
    <Text style={styles.icon}>{icon}</Text>
  ) : (
    icon
  );

  return (
    <View style={styles.container}>
      {icon && (
        <View style={styles.iconContainer}>
          {iconElement}
        </View>
      )}
      <Text variant="medium" style={styles.title}>{title}</Text>
      {message && <Text variant="regular" style={styles.message}>{message}</Text>}
      {action && <View style={styles.actionContainer}>{action}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,                // 24px
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,         // 16px
  },
  icon: {
    fontSize: 32,
    color: colors.textSecondary,
  },
  title: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 22,
    marginBottom: spacing.xs,           // 4px
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  actionContainer: {
    marginTop: spacing.lg,              // 20px
  },
});

