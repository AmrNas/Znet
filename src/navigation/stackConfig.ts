/**
 * Stack Navigator Configuration - Unified animations and transitions
 */
import { CardStyleInterpolators } from '@react-navigation/stack';
import type { StackNavigationOptions } from '@react-navigation/stack';

export const stackScreenOptions: StackNavigationOptions = {
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  headerStyle: {
    elevation: 0,
    shadowOpacity: 0,
  },
  transitionSpec: {
    open: {
      animation: 'timing' as const,
      config: {
        duration: 300,
      },
    },
    close: {
      animation: 'timing' as const,
      config: {
        duration: 250,
      },
    },
  },
};

