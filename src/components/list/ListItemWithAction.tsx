/**
 * List Item With Action - Enhanced list item
 * عنصر قائمة محسّن مع إجراءات
 */
import React, { useMemo, useRef, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View, ViewStyle, Animated } from 'react-native';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { StatusBadge } from './StatusBadge';

interface ListItemWithActionProps {
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  rightComponent?: React.ReactNode;
  status?: {
    label: string;
    color: string;
  };
  onPress?: () => void;
  style?: ViewStyle;
}

const ListItemWithActionComponent: React.FC<ListItemWithActionProps> = ({
  title,
  subtitle,
  icon,
  rightComponent,
  status,
  onPress,
  style,
}) => {
  const Component = useMemo(() => (onPress ? TouchableOpacity : View), [onPress]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);
  
  const iconElement = useMemo(() => {
    if (!icon) return null;
    return typeof icon === 'string' ? (
      <Text style={styles.icon}>{icon}</Text>
    ) : (
      icon
    );
  }, [icon]);

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Component
        onPress={onPress}
        activeOpacity={0.7}
        style={[styles.container, style]}
      >
      {icon && (
        <View style={styles.iconContainer}>
          {iconElement}
        </View>
      )}
      <View style={styles.content}>
        <Text variant="medium" style={styles.title}>{title}</Text>
        {subtitle && <Text variant="regular" style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {status && (
        <StatusBadge label={status.label} color={status.color} />
      )}
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
      </Component>
    </Animated.View>
  );
};

export const ListItemWithAction = React.memo(ListItemWithActionComponent);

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
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(41, 149, 188, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  right: {
    marginLeft: spacing.md,
  },
});

