/**
 * Stack Navigator Configuration - Professional unified navigation
 */
import { CardStyleInterpolators } from '@react-navigation/stack';
import type { StackNavigationOptions } from '@react-navigation/stack';
import { colors, typography, spacing } from '../theme';

// Professional header options for all stack screens
export const headerOptions: StackNavigationOptions = {
  headerStyle: {
    backgroundColor: colors.white,
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderBottomWidth: 0,
  },
  headerTitleStyle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 17,
    color: colors.text,
  },
  headerTintColor: colors.primary,
  headerTitleAlign: 'center',
  headerBackTitleVisible: false,
  headerLeftContainerStyle: {
    paddingStart: spacing.sm,
  },
  headerRightContainerStyle: {
    paddingEnd: spacing.sm,
  },
};

// Stack screen options with smooth transitions
export const stackScreenOptions: StackNavigationOptions = {
  ...headerOptions,
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  transitionSpec: {
    open: {
      animation: 'timing' as const,
      config: {
        duration: 280,
      },
    },
    close: {
      animation: 'timing' as const,
      config: {
        duration: 220,
      },
    },
  },
  gestureEnabled: true,
  gestureDirection: 'horizontal',
};

// Get header options with custom title
export const getScreenOptions = (title: string): StackNavigationOptions => ({
  ...stackScreenOptions,
  title,
  headerShown: true,
});

