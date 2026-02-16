/**
 * Select Input Component
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface SelectOption {
  label: string;
  value: string;
}

interface SelectInputProps {
  label?: string;
  value?: string;
  options: SelectOption[];
  placeholder?: string;
  onSelect: (value: string) => void;
  error?: string;
  disabled?: boolean;
  containerStyle?: any;
}

export const SelectInput: React.FC<SelectInputProps> = ({
  label,
  value,
  options,
  placeholder = 'اختر...',
  onSelect,
  error,
  disabled = false,
  containerStyle,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const insets = useSafeAreaInsets();

  const selectedOption = options.find((opt) => opt.value === value);

  const [searchQuery, setSearchQuery] = useState('');

  // Filter options based on search query
  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle keyboard visibility
  useEffect(() => {
    if (modalVisible) {
      const showSubscription = Keyboard.addListener('keyboardDidShow', (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      });
      const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
        setKeyboardHeight(0);
      });

      return () => {
        showSubscription.remove();
        hideSubscription.remove();
      };
    } else {
      // Reset search when modal closes
      setSearchQuery('');
    }
  }, [modalVisible]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text variant="medium" style={styles.label}>{label}</Text>}
      <TouchableOpacity
        style={[
          styles.selectContainer,
          error && styles.selectContainerError,
          disabled && styles.disabled,
        ]}
        onPress={() => {
          if (!disabled) {
            Keyboard.dismiss();
            // تأخير بسيط للسماح للوحة المفاتيح بالإغلاق بسلاسة قبل فتح القائمة
            setTimeout(() => {
              setModalVisible(true);
            }, 100);
          }
        }}
        disabled={disabled}
      >
        <Text
          variant="regular"
          style={[
            styles.selectText,
            !selectedOption && styles.placeholderText,
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>
      {error && <Text variant="regular" style={styles.errorText}>{error}</Text>}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View
            style={[
              styles.modalContent,
              {
                paddingBottom: Math.max(keyboardHeight, insets.bottom),
                maxHeight: keyboardHeight > 0 ? '70%' : '90%',
                minHeight: keyboardHeight > 0 ? '50%' : '60%',
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text variant="bold" style={styles.modalTitle}>{label || 'اختر'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text variant="bold" style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar - Client Side */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="بحث..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor={colors.textLight}
              />
            </View>

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.option,
                    value === item.value && styles.selectedOption,
                  ]}
                  onPress={() => {
                    onSelect(item.value);
                    setModalVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    variant="regular"
                    style={[
                      styles.optionText,
                      value === item.value && styles.selectedOptionText,
                    ]}
                    numberOfLines={2}
                  >
                    {item.label}
                  </Text>
                  {value === item.value && (
                    <View style={styles.checkmarkContainer}>
                      <Text variant="bold" style={styles.checkmark}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text variant="regular" style={styles.emptyText}>
                    {options.length === 0 ? 'لا توجد خيارات' : 'لا توجد نتائج للبحث'}
                  </Text>
                </View>
              }
              style={styles.flatList}
              contentContainerStyle={[
                styles.flatListContent,
                { paddingBottom: spacing.lg },
              ]}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  selectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: spacing.lg,
    minHeight: 52,
  },
  selectContainerError: {
    borderColor: colors.error,
  },
  disabled: {
    opacity: 0.5,
  },
  selectText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.text,
    textAlign: 'right',
    paddingRight: spacing.sm,
  },
  placeholderText: {
    color: colors.textLight,
  },
  arrow: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.error,
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  flatList: {
    flex: 1,
  },
  flatListContent: {
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
    backgroundColor: colors.cardBackground,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
  },
  closeButton: {
    fontSize: 24,
    color: colors.textSecondary,
  },
  searchContainer: {
    padding: spacing.md,
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 40,
    textAlign: 'right',
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.cardBackground,
    minHeight: 56,
  },
  selectedOption: {
    backgroundColor: colors.secondary + '15',
    borderRightWidth: 4,
    borderRightColor: colors.secondary,
  },
  optionText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.text,
    textAlign: 'right',
    marginRight: spacing.md,
  },
  selectedOptionText: {
    color: colors.secondary,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  checkmarkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 16,
    color: colors.white,
  },
  separator: {
    height: 1,
    backgroundColor: colors.accent,
    marginHorizontal: spacing.xl,
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.textLight,
    textAlign: 'center',
  },
});

