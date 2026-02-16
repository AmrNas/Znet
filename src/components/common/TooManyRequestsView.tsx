/**
 * Too Many Requests View Component
 * Unified component to display "Too Many Requests" error message
 */
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from './Text';
import { Button } from './Button';
import { colors, spacing, borderRadius } from '../../theme';
import { typography } from '../../theme/typography';
import { screenStyles } from '../../styles/screenStyles';

interface TooManyRequestsViewProps {
  onRetry?: () => void;
  message?: string;
  style?: any;
}

export const TooManyRequestsView: React.FC<TooManyRequestsViewProps> = ({
  onRetry,
  message = 'تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة بعد قليل.',
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <Text variant="bold" style={styles.icon}>⏱️</Text>
        <Text variant="bold" style={styles.title}>تم تجاوز الحد المسموح</Text>
        <Text variant="regular" style={styles.message}>{message}</Text>
        {onRetry && (
          <Button
            title="إعادة المحاولة"
            onPress={onRetry}
            variant="primary"
            style={styles.retryButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxxl,
    minHeight: 200,
  },
  content: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.xl,
    padding: spacing.xxxl,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 400,
    ...screenStyles.form,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    fontSize: 64,
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.warning,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  retryButton: {
    marginTop: spacing.md,
    minWidth: 150,
  },
});
