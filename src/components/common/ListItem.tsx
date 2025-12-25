/**
 * Modern List Item Component - Based on Template Design
 */
import React from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface ListItemProps {
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  style?: ViewStyle;
  isLast?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({
  title,
  subtitle,
  icon,
  onPress,
  rightComponent,
  style,
  isLast = false,
}) => {
  const Component = onPress ? TouchableOpacity : View;

  return (
    <Component
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.container, !isLast && styles.borderBottom, style]}
    >
      {icon && (
        <View style={styles.iconContainer}>
          {typeof icon === 'string' ? (
            <Text style={styles.iconText}>{icon}</Text>
          ) : (
            icon
          )}
        </View>
      )}
      <View style={styles.content}>
        <Text variant="medium" style={styles.title}>{title}</Text>
        {subtitle && <Text variant="regular" style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
    </Component>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.light,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    shadowColor: colors.shadowLight,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  borderBottom: {
    borderBottomWidth: 0,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(41, 149, 188, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  right: {
    marginLeft: spacing.md,
  },
});

