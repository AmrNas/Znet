/**
 * Info Card Component - For displaying information
 * بطاقة معلومات موحدة
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, I18nManager } from 'react-native';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface InfoCardProps {
  label: string;
  value: string | React.ReactNode;
  icon?: string;
  style?: ViewStyle;
}

const InfoCardComponent: React.FC<InfoCardProps> = ({
  label,
  value,
  icon,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="regular" style={styles.label}>{label}</Text>
          {typeof value === 'string' ? (
            <Text variant="medium" style={styles.value}>{value}</Text>
          ) : (
            value
          )}
        </View>
        {icon && (
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{icon}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export const InfoCard = React.memo(InfoCardComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(41, 149, 188, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  icon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  value: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
});

