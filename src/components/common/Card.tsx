/**
 * Modern Card Component - Based on Template Design
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  withGradient?: boolean;
  icon?: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  withGradient = true,
  icon,
  title,
  subtitle,
}) => {
  const cardContent = (
    <View style={styles.content}>
      {(icon || title || subtitle) && (
        <View style={styles.header}>
          {icon && (
            <LinearGradient
              colors={colors.secondaryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconContainer}
            >
              {icon}
            </LinearGradient>
          )}
          {(title || subtitle) && (
            <View style={styles.headerText}>
              {title && <Text variant="bold" style={styles.title}>{title}</Text>}
              {subtitle && <Text variant="regular" style={styles.subtitle}>{subtitle}</Text>}
            </View>
          )}
        </View>
      )}
      {children}
    </View>
  );

  if (withGradient) {
    return (
      <LinearGradient
        colors={colors.cardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, style]}
      >
        {cardContent}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.card, styles.cardSolid, style]}>
      {cardContent}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(41, 149, 188, 0.1)',
    shadowColor: colors.shadowMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  cardSolid: {
    backgroundColor: colors.light,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    overflow: 'hidden',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: typography.fontFamily.regular,
    color: colors.secondary,
  },
});

