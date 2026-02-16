/**
 * Custom Bottom Tab Bar - Unified Professional Design
 * شريط تبويب سفلي موحد واحترافي
 */
import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : typeof options.title === 'string'
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (route.name === 'Menu') {
              // Always navigate to MenuMain when Menu tab is pressed (even if already focused)
              if (!event.defaultPrevented) {
                navigation.navigate('Menu', { screen: 'MenuMain' });
              }
            } else if (route.name === 'Payments') {
              // Always navigate to PaymentList when Payments tab is pressed
              if (!event.defaultPrevented) {
                navigation.navigate('Payments', { screen: 'PaymentList' });
              }
            } else if (route.name === 'Export') {
              // Always navigate to ExportMain when Export tab is pressed
              if (!event.defaultPrevented) {
                navigation.navigate('Export', { screen: 'ExportMain' });
              }
            } else if (route.name === 'Settings') {
              // Always navigate to SettingsMain when Settings tab is pressed
              if (!event.defaultPrevented) {
                navigation.navigate('Settings', { screen: 'SettingsMain' });
              }
            } else if (!isFocused && !event.defaultPrevented) {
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
              label={label.toString()}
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
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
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
    paddingHorizontal: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    marginHorizontal: 2,
  },
  tabFocused: {
    backgroundColor: colors.secondary + '12',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: spacing.xs,
    opacity: 0.5,
  },
  iconContainerFocused: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  labelFocused: {
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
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

