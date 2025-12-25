/**
 * Splash Screen
 */
import React, { useEffect } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme';
import { StatusBar } from 'expo-status-bar';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const initialize = useAuthStore((state) => state.initialize);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    const init = async () => {
      await initialize();
      // Small delay for smooth transition
      setTimeout(() => {
        onFinish();
      }, 1000);
    };

    init();
  }, [initialize, onFinish]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.logo}>Z Net</Text>
        <Text style={styles.subtitle}>نظام إدارة وكلاء Starlink</Text>
        <ActivityIndicator
          size="large"
          color={colors.secondary}
          style={styles.loader}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logo: {
    fontSize: typography.fontSize.xxxl * 2,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
    marginBottom: spacing.xxxl,
  },
  loader: {
    marginTop: spacing.xl,
  },
});

