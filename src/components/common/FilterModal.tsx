/**
 * Filter Modal Component
 */
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Text } from './Text';
import { SelectInput } from '../forms/SelectInput';
import { CheckboxInput } from '../forms/CheckboxInput';
import { Button } from './Button';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export interface FilterOption {
  key: string;
  label: string;
  type: 'select' | 'text' | 'checkbox';
  options?: { label: string; value: string }[];
  value?: any;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: Record<string, any>) => void;
  filters: FilterOption[];
  initialValues?: Record<string, any>;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  filters,
  initialValues = {},
}) => {
  const [filterValues, setFilterValues] = useState<Record<string, any>>(initialValues);

  const handleApply = () => {
    onApply(filterValues);
    onClose();
  };

  const handleReset = () => {
    setFilterValues({});
    onApply({});
    onClose();
  };

  const updateFilter = (key: string, value: any) => {
    setFilterValues({ ...filterValues, [key]: value });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.content} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <Text variant="bold" style={styles.title}>الفلترة</Text>
            <TouchableOpacity onPress={onClose}>
              <Text variant="bold" style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.filtersContainer}>
            {filters.map((filter) => {
              if (filter.type === 'select' && filter.options) {
                return (
                  <SelectInput
                    key={filter.key}
                    label={filter.label}
                    value={filterValues[filter.key] || filter.value}
                    options={filter.options}
                    onSelect={(value) => updateFilter(filter.key, value)}
                  />
                );
              }

              if (filter.type === 'checkbox') {
                return (
                  <CheckboxInput
                    key={filter.key}
                    label={filter.label}
                    value={filterValues[filter.key] || false}
                    onToggle={(value) => updateFilter(filter.key, value)}
                  />
                );
              }

              return null;
            })}
          </ScrollView>

          <View style={styles.actions}>
            <Button
              title="إعادة تعيين"
              onPress={handleReset}
              variant="secondary"
              style={styles.resetButton}
            />
            <Button
              title="تطبيق"
              onPress={handleApply}
              variant="primary"
              style={styles.applyButton}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: colors.light,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '80%',
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  closeButton: {
    fontSize: 24,
    color: colors.textSecondary,
  },
  filtersContainer: {
    padding: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    padding: spacing.xl,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.accent,
  },
  resetButton: {
    flex: 1,
  },
  applyButton: {
    flex: 1,
  },
});

