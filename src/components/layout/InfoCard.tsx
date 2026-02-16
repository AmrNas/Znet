/**
 * Info Card Component - For displaying information
 * بطاقة معلومات موحدة
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, I18nManager } from 'react-native';
import { Text } from '../common/Text';
import { MarqueeText } from '../common/MarqueeText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface InfoCardProps {
  label: string;
  value: string | React.ReactNode;
  icon?: string;
  style?: ViewStyle;
  textAlign?: 'left' | 'right' | 'center';
}

const InfoCardComponent: React.FC<InfoCardProps> = ({
  label,
  value,
  icon,
  style,
  textAlign,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text variant="regular" style={styles.label}>{label}</Text>
          {typeof value === 'string' ? (
            <MarqueeText
              text={value}
              textStyle={[styles.value, textAlign ? { textAlign } : {}]}
            />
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
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white to blend with gradient
    borderRadius: borderRadius.base,    // 12px
    padding: spacing.base,              // 16px
    marginBottom: spacing.xs,           // 4px - Reduced vertical margin
    borderWidth: 1,
    borderColor: colors.border + '40', // Lighter border for better blend
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Changed from 'center' to 'flex-start' for better alignment
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,      // 8px
    backgroundColor: colors.secondary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginStart: spacing.md,            // 12px
    marginTop: 2, // Align with text
  },
  icon: {
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
    minWidth: 0, // Ensure flex item can shrink
    alignItems: 'flex-start', // Align content to start for complex ReactNode values
  },
  label: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,            // Colored label to highlight the key
    lineHeight: 16,
    marginBottom: spacing.xs,           // 4px
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  value: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 20,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
});

