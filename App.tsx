/**
 * Main App Component with React Query Provider
 * Expo Entry Point
 * RTL Support Enabled
 */
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { I18nManager } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
} from '@expo-google-fonts/tajawal';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors } from './src/theme';
import { LoadingSpinner } from './src/components/common/LoadingSpinner';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const [fontsLoaded] = useFonts({
    'Tajawal-Regular': Tajawal_400Regular,
    'Tajawal-Medium': Tajawal_500Medium,
    'Tajawal-Bold': Tajawal_700Bold,
  });

  // Enable RTL on app start
  useEffect(() => {
    if (I18nManager.isRTL === false) {
      I18nManager.forceRTL(true);
      I18nManager.allowRTL(true);
      // Note: On Android, you may need to restart the app for RTL to take effect
    }
  }, []);

  if (!fontsLoaded) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" backgroundColor={colors.light} />
        <AppNavigator />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export default App;
