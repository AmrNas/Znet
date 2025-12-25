/**
 * Custom Bottom Tab Bar - Unified Professional Design
 * شريط تبويب سفلي موحد واحترافي
 */
import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const icon = options.tabBarIcon
            ? options.tabBarIcon({ focused: isFocused, color: '', size: 0 })
            : null;

          return (
            <TabButton
              key={route.key}
              route={route}
              isFocused={isFocused}
              icon={icon}
              label={label}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light,
    borderTopWidth: 1,
    borderTopColor: colors.accent,
    paddingBottom: Platform.OS === 'ios' ? spacing.md : spacing.sm,
    paddingTop: spacing.sm,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadowLight,
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.xs,
  },
  tabFocused: {
    backgroundColor: colors.secondary + '15',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: spacing.xs,
    opacity: 0.6,
  },
  iconContainerFocused: {
    opacity: 1,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textLight,
    textAlign: 'center',
  },
  labelFocused: {
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
    fontWeight: typography.fontWeight.medium,
  },
});

/**
 * Tab Button Component with Animation
 */
interface TabButtonProps {
  route: any;
  isFocused: boolean;
  icon: any;
  label: string;
  onPress: () => void;
  onLongPress: () => void;
  accessibilityRole: string;
  accessibilityState: any;
  accessibilityLabel?: string;
  testID?: string;
}

const TabButton: React.FC<TabButtonProps> = ({
  isFocused,
  icon,
  label,
  onPress,
  onLongPress,
  accessibilityRole,
  accessibilityState,
  accessibilityLabel,
  testID,
}) => {
  const scaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0.9)).current;
  const opacityAnim = useRef(new Animated.Value(isFocused ? 1 : 0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isFocused ? 1 : 0.9,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: isFocused ? 1 : 0.6,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused]);

  return (
    <TouchableOpacity
      accessibilityRole={accessibilityRole as any}
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.tab, isFocused && styles.tabFocused]}
      activeOpacity={0.7}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        {icon && (
          <Animated.View style={[styles.iconContainer, isFocused && styles.iconContainerFocused]}>
            {icon}
          </Animated.View>
        )}
        <Text
          variant={isFocused ? "medium" : "regular"}
          style={[
            styles.label,
            isFocused && styles.labelFocused,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

