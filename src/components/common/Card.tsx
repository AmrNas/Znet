/**
 * Modern Card Component - Professional Design
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getShadow } from '../../theme/shadows';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  withGradient?: boolean;
  icon?: React.ReactNode;
  title?: string;
  subtitle?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  withGradient = false,
  icon,
  title,
  subtitle,
  noPadding = false,
}) => {
  const cardContent = (
    <View style={[styles.content, noPadding && styles.noPadding]}>
      {(icon || title || subtitle) && (
        <View style={styles.header}>
          {icon && (
            <View style={styles.iconContainer}>
              {icon}
            </View>
          )}
          {(title || subtitle) && (
            <View style={styles.headerText}>
              {title && (
                <Text variant="bold" style={styles.title}>{title}</Text>
              )}
              {subtitle && (
                <Text variant="regular" style={styles.subtitle}>{subtitle}</Text>
              )}
            </View>
          )}
        </View>
      )}
      {children}
    </View>
  );

  if (withGradient) {
    return (
      <View style={[styles.cardWrapper, style]}>
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.95)', 'rgba(248, 250, 252, 0.9)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.card}
        >
          {cardContent}
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.cardWrapper, styles.card, style]}>
      {cardContent}
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    borderRadius: borderRadius.base,    // 12px
    ...getShadow('sm'),
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white to blend with gradient
    borderRadius: borderRadius.base,    // 12px
    padding: spacing.base,              // 16px
  },
  content: {},
  noPadding: {
    margin: -spacing.base,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,           // 12px
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,      // 8px
    backgroundColor: colors.secondary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: spacing.md,              // 12px
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 22,
    marginBottom: spacing.xxs,          // 2px
  },
  subtitle: {
    fontSize: 13,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});

