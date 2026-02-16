/**
 * Section Header Component - For sections within pages
 * رأس القسم للاستخدام داخل الصفحات
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../common/Text';
import { colors, spacing, typography } from '../../theme';

interface SectionHeaderProps {
  title: string;
  action?: React.ReactNode;
  style?: ViewStyle;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  action,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <Text variant="medium" style={styles.title}>{title}</Text>
      {action && <View style={styles.action}>{action}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,           // 12px
    marginTop: spacing.lg,              // 20px
  },
  title: {
    fontSize: 14,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 20,
  },
  action: {
    marginStart: spacing.md,            // 12px
  },
});

