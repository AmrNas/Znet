/**
 * Page Header Component - Unified Header for all pages
 * رأس موحد لجميع الصفحات
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../common/Text';
import { colors, spacing, typography } from '../../theme';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  style?: ViewStyle;
}

const PageHeaderComponent: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="bold" style={styles.title}>{title}</Text>
          {subtitle && <Text variant="regular" style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {rightAction && <View style={styles.actionContainer}>{rightAction}</View>}
      </View>
    </View>
  );
};

export const PageHeader = React.memo(PageHeaderComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
    shadowColor: colors.shadowLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  actionContainer: {
    marginLeft: spacing.md,
  },
});

