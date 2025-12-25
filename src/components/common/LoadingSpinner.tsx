/**
 * Loading Spinner Component
 */
import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { ScreenContainer } from './ScreenContainer';
import { colors } from '../../theme';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = colors.secondary,
  fullScreen = false,
}) => {
  if (fullScreen) {
    return (
      <ScreenContainer>
        <View style={styles.fullScreen}>
          <ActivityIndicator size={size} color={color} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});

