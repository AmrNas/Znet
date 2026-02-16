/**
 * Filter Modal Component with Smooth Animations
 * مودال الفلترة مع أنيميشنات سلسة
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Text } from './Text';
import { SelectInput } from '../forms/SelectInput';
import { PaginatedSelectInput } from '../forms/PaginatedSelectInput';
import { CheckboxInput } from '../forms/CheckboxInput';
import { Button } from './Button';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export interface FilterOption {
  key: string;
  label: string;
  type: 'select' | 'text' | 'checkbox' | 'paginatedSelect';
  options?: { label: string; value: string }[];
  fetchFn?: (page: number, search?: string) => Promise<any>;
  getLabel?: (item: any) => string;
  getValue?: (item: any) => string;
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

  // Reanimated values - قيم reanimated
  const translateY = useSharedValue(600);
  const opacity = useSharedValue(0);

  // Animate modal when visible changes - أنيميشن المودال عند تغيير الحالة
  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
        mass: 1,
      });
    } else {
      opacity.value = withTiming(0, {
        duration: 250,
        easing: Easing.in(Easing.cubic),
      });
      translateY.value = withTiming(600, {
        duration: 250,
        easing: Easing.in(Easing.cubic),
      });
    }
  }, [visible]);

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

  // Animated styles - الأنيميشنات المطبقة
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View style={[styles.content, contentStyle]} onStartShouldSetResponder={() => true}>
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

              if (filter.type === 'paginatedSelect' && filter.fetchFn && filter.getLabel && filter.getValue) {
                return (
                  <PaginatedSelectInput
                    key={filter.key}
                    label={filter.label}
                    value={filterValues[filter.key] || filter.value}
                    fetchFn={filter.fetchFn}
                    getLabel={filter.getLabel}
                    getValue={filter.getValue}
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
        </Animated.View>
      </Animated.View>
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
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
    minHeight: 400,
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

