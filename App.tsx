/**
 * Main App Component with React Query Provider
 * Expo Entry Point
 * RTL Support Enabled
 */
import React, { useEffect, Component, ErrorInfo } from 'react';
import { StatusBar } from 'expo-status-bar';
import { I18nManager, View, Text, StyleSheet } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
} from '@expo-google-fonts/tajawal';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors, spacing, typography } from './src/theme';
import { LoadingSpinner } from './src/components/common/LoadingSpinner';
import { NetworkStatusPopup } from './src/components';

// Error Boundary Component
class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>حدث خطأ</Text>
          <Text style={styles.errorText}>
            {this.state.error?.message || 'خطأ غير معروف'}
          </Text>
          <Text style={styles.errorHint}>
            يرجى إعادة تشغيل التطبيق
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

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
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" backgroundColor={colors.white} />
          <AppNavigator />
          <NetworkStatusPopup />
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  errorTitle: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    fontWeight: 'bold', // Fallback for system fonts
    color: colors.error,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  errorText: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  errorHint: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

export default App;
