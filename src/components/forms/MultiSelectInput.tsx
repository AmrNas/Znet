/**
 * Multi-Select Input Component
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

interface MultiSelectOption {
    label: string;
    value: string;
}

interface MultiSelectInputProps {
    label?: string;
    values: string[]; // Selected values
    options: MultiSelectOption[];
    placeholder?: string;
    onSelect: (values: string[]) => void;
    error?: string;
    disabled?: boolean;
    containerStyle?: any;
}

export const MultiSelectInput: React.FC<MultiSelectInputProps> = ({
    label,
    values = [],
    options,
    placeholder = 'اختر...',
    onSelect,
    error,
    disabled = false,
    containerStyle,
}) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const insets = useSafeAreaInsets();

    // Selected labels for summary display
    const selectedOptions = options.filter((opt) => values.includes(opt.value));
    const displaySummary = selectedOptions.length > 0
        ? `${selectedOptions.length} تم اختيار`
        : placeholder;

    // Filter options based on search query
    const filteredOptions = options.filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleOption = (value: string) => {
        let newValues;
        if (values.includes(value)) {
            newValues = values.filter(v => v !== value);
        } else {
            newValues = [...values, value];
        }
        onSelect(newValues);
    };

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
                        values.length === 0 && styles.placeholderText,
                    ]}
                >
                    {displaySummary}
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
                                <Text variant="bold" style={styles.saveButton}>حفظ</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Search Bar */}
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
                            renderItem={({ item }) => {
                                const isSelected = values.includes(item.value);
                                return (
                                    <TouchableOpacity
                                        style={[
                                            styles.option,
                                            isSelected && styles.selectedOption,
                                        ]}
                                        onPress={() => toggleOption(item.value)}
                                        activeOpacity={0.7}
                                    >
                                        <Text
                                            variant="regular"
                                            style={[
                                                styles.optionText,
                                                isSelected && styles.selectedOptionText,
                                            ]}
                                            numberOfLines={2}
                                        >
                                            {item.label}
                                        </Text>
                                        <View style={[
                                            styles.checkbox,
                                            isSelected && styles.checkboxSelected
                                        ]}>
                                            {isSelected && <Text style={styles.checkmark}>✓</Text>}
                                        </View>
                                    </TouchableOpacity>
                                );
                            }}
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
        fontFamily: typography.fontFamily.bold,
        color: colors.primary,
    },
    saveButton: {
        color: colors.secondary,
        fontSize: typography.fontSize.lg,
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
        height: 48,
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
        minHeight: 60,
    },
    selectedOption: {
        backgroundColor: colors.secondary + '10',
    },
    optionText: {
        flex: 1,
        fontSize: typography.fontSize.base,
        color: colors.text,
        textAlign: 'right',
        marginRight: spacing.md,
    },
    selectedOptionText: {
        color: colors.secondary,
        fontFamily: typography.fontFamily.medium,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: colors.accent,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surface,
    },
    checkboxSelected: {
        backgroundColor: colors.secondary,
        borderColor: colors.secondary,
    },
    checkmark: {
        color: colors.white,
        fontSize: 14,
        fontWeight: 'bold',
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
        color: colors.textLight,
        textAlign: 'center',
    },
});
