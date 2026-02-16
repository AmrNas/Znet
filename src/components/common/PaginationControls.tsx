/**
 * Pagination Controls Component
 * أزرار التنقل بين الصفحات
 */
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from './Text';
import { colors, spacing } from '../../theme';
import { getShadow } from '../../theme/shadows';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  isLoading = false,
}) => {
  // Don't show pagination if there's only one page or no pages
  if (totalPages <= 1) {
    return null;
  }

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const handlePrevious = () => {
    if (canGoPrevious && !isLoading) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext && !isLoading) {
      onPageChange(currentPage + 1);
    }
  };

  const containerShadow = getShadow('sm');
  const buttonShadow = getShadow('sm');

  return (
    <View style={[styles.container, containerShadow]}>
      <TouchableOpacity
        onPress={handlePrevious}
        disabled={!canGoPrevious || isLoading}
        style={[
          styles.button,
          buttonShadow,
          styles.prevButton,
          (!canGoPrevious || isLoading) && styles.disabledButton,
        ]}
        activeOpacity={0.7}
      >
        <Text
          variant="medium"
          style={[
            styles.buttonText,
            (!canGoPrevious || isLoading) && styles.disabledText,
          ]}
        >
          السابق
        </Text>
      </TouchableOpacity>

      <View style={styles.pageInfo}>
        <Text variant="medium" style={styles.pageText}>
          {currentPage} / {totalPages}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleNext}
        disabled={!canGoNext || isLoading}
        style={[
          styles.button,
          buttonShadow,
          styles.nextButton,
          (!canGoNext || isLoading) && styles.disabledButton,
        ]}
        activeOpacity={0.7}
      >
        <Text
          variant="medium"
          style={[
            styles.buttonText,
            (!canGoNext || isLoading) && styles.disabledText,
          ]}
        >
          التالي
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  button: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.primary,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prevButton: {
    marginRight: spacing.md,
  },
  nextButton: {
    marginLeft: spacing.md,
  },
  disabledButton: {
    backgroundColor: colors.border,
    opacity: 0.5,
  },
  buttonText: {
    color: colors.textOnPrimary,
    fontSize: 14,
  },
  disabledText: {
    color: colors.textSecondary,
  },
  pageInfo: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pageText: {
    color: colors.text,
    fontSize: 14,
  },
});
