/**
 * Search Bar Component
 */
import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from './Text';
import { Input } from './Input';
import { colors, spacing } from '../../theme';

interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
}

const SearchBarComponent: React.FC<SearchBarProps> = ({
  value = '',
  onChangeText,
  placeholder = 'البحث...',
}) => {
  const rightIcon = useMemo(() => (
    <Text style={styles.searchIcon}>🔍</Text>
  ), []);

  return (
    <View style={styles.container}>
      {onChangeText && (
        <View style={styles.searchContainer}>
          <Input
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            style={styles.input}
            rightIcon={rightIcon}
          />
        </View>
      )}
    </View>
  );
};

export const SearchBar = React.memo(SearchBarComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchContainer: {
    flex: 1,
  },
  input: {
    marginBottom: 0,
  },
  searchIcon: {
    fontSize: 18,
  },
});

