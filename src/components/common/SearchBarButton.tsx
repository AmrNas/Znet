/**
 * Search Bar Button Component - Facebook-style search bar
 * زر البحث على نمط فيسبوك
 */
import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './Text';
import { colors, spacing, borderRadius, typography } from '../../theme';

interface SearchBarButtonProps {
  onPress: () => void;
  placeholder?: string;
  style?: ViewStyle;
}

export const SearchBarButton: React.FC<SearchBarButtonProps> = ({
  onPress,
  placeholder = 'بحث...',
  style,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Text style={styles.icon}>🔍</Text>
        <Text style={styles.placeholder}>{placeholder}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
    shadowColor: colors.shadowLight,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 18,
    marginLeft: spacing.sm,
    opacity: 0.6,
  },
  placeholder: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.textLight,
    flex: 1,
    textAlign: 'right',
  },
});

