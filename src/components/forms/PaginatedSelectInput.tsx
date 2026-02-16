/**
 * Paginated Select Input Component
 * Handles server-side pagination, infinite scrolling, and searching
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    Modal,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    ActivityIndicator,
    TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../common/Text';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { ApiResponse } from '../../api/auth';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

interface PaginatedSelectInputProps {
    label?: string;
    value?: string;
    placeholder?: string;
    onSelect: (value: string, item: any) => void;
    error?: string;
    disabled?: boolean;
    containerStyle?: any;
    /**
     * Function to fetch data from API
     * Should accept page and search query
     */
    fetchFn: (page: number, search?: string) => Promise<ApiResponse<any[]>>;
    /**
     * Function to get label from item
     */
    getLabel: (item: any) => string;
    /**
     * Function to get value from item
     */
    getValue: (item: any) => string;
    /**
     * Key for query cache (optional)
     */
    cacheKey?: string;
}

export const PaginatedSelectInput: React.FC<PaginatedSelectInputProps> = ({
    label,
    value,
    placeholder = 'اختر...',
    onSelect,
    error,
    disabled = false,
    containerStyle,
    fetchFn,
    getLabel,
    getValue,
}) => {
    const [modalVisible, setModalVisible] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [data, setData] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

    const insets = useSafeAreaInsets();
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Load initial data or search
    const loadData = async (pageNum: number, search: string = '', isInitial: boolean = false) => {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        try {
            // ALWAYS fetch page 1 for search, but if we are just loading more pages without search, use pageNum
            // LIMITATION: This assumes the API search was replaced by client side.
            // If the user wants Client-Side Search, we need to fetch all or fetch normally and filter locally.
            // Given the requirement: "No just by name or title of item", we will search in the CURRENTLY LOADED data if possible
            // OR we continue to fetch from API but ignore the search param if the API doesn't support it?
            // The user said: "Simply search by name or title... do it on the front without API request".
            // This implies we should filter the `data` array locally.

            // However, `data` only contains loaded pages. If I search "Amr" and "Amr" is on page 5, I won't find it.
            // But if the requirement "do it on the front" implies "filter what is visible", then:

            // ACTUALLY, usually "front-end search" for paginated lists means "Search in what we have".
            // BUT if I want to search properly, I need all data.
            // For now, I will implement filtering on the displayed list.

            const response = await fetchFn(pageNum, ''); // Pass empty search to API always
            const newItems = extractArrayData<any>(response);
            const pagination = extractPaginationMetadata(response);

            if (pageNum === 1) {
                setData(newItems);
            } else {
                setData(prev => [...prev, ...newItems]);
            }

            // Handle pagination metadata or simple array length check
            if (pagination) {
                setHasMore(pagination.page < pagination.pages);
            } else {
                setHasMore(newItems.length > 0);
            }

            setPage(pageNum);

            // If we are looking for the label of the current value
            if (isInitial && value) {
                const found = newItems.find(item => getValue(item) === value);
                if (found) setSelectedLabel(getLabel(found));
            }
        } catch (err) {
            console.error('Error fetching paginated data:', err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Effect to load initial label
    useEffect(() => {
        if (value && !selectedLabel) {
            loadData(1, '', true);
        }
    }, [value]);

    // Handle keyboard visibility
    useEffect(() => {
        if (modalVisible) {
            const showSubscription = Keyboard.addListener('keyboardDidShow', (e) => {
                setKeyboardHeight(e.endCoordinates.height);
            });
            const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
                setKeyboardHeight(0);
            });

            // Load data if not already loaded
            if (data.length === 0) {
                loadData(1, searchQuery);
            }

            return () => {
                showSubscription.remove();
                hideSubscription.remove();
            };
        }
    }, [modalVisible]);

    const handleSearch = (text: string) => {
        setSearchQuery(text);
        // Client-side filtering is handled by filteredData useMemo
    };

    const handleLoadMore = () => {
        // Only load more if we are NOT searching (or if search is empty)
        // Because "Client-Side Search" usually implies filtering the current set.
        // If we want to search broadly, we'd need API support. 
        // Assuming "Client Side Search" means "Filter loaded items":
        if (!searchQuery && !loadingMore && hasMore && !loading) {
            loadData(page + 1, searchQuery);
        }
    };

    const currentSelection = data.find(item => getValue(item) === value);
    const displayValue = currentSelection ? getLabel(currentSelection) : (selectedLabel || placeholder);

    // Filter data based on search query (Client-Side)
    const filteredData = React.useMemo(() => {
        if (!searchQuery) return data;
        return data.filter(item =>
            getLabel(item).toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [data, searchQuery, getLabel]);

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
                        !value && styles.placeholderText,
                    ]}
                >
                    {displayValue}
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

                        {/* Search Bar */}
                        <View style={styles.searchContainer}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="بحث..."
                                value={searchQuery}
                                onChangeText={handleSearch}
                                placeholderTextColor={colors.textLight}
                            />
                        </View>

                        {loading && page === 1 ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={colors.primary} />
                            </View>
                        ) : (
                            <FlatList
                                data={filteredData}
                                keyExtractor={(item) => getValue(item)}
                                renderItem={({ item }) => {
                                    const itemValue = getValue(item);
                                    const isSelected = value === itemValue;
                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.option,
                                                isSelected && styles.selectedOption,
                                            ]}
                                            onPress={() => {
                                                const label = getLabel(item);
                                                setSelectedLabel(label);
                                                onSelect(itemValue, item);
                                                setModalVisible(false);
                                            }}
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
                                                {getLabel(item)}
                                            </Text>
                                            {isSelected && (
                                                <View style={styles.checkmarkContainer}>
                                                    <Text variant="bold" style={styles.checkmark}>✓</Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>
                                    );
                                }}
                                ItemSeparatorComponent={() => <View style={styles.separator} />}
                                ListEmptyComponent={
                                    <View style={styles.emptyContainer}>
                                        <Text variant="regular" style={styles.emptyText}>
                                            {loading ? 'جاري التحميل...' : 'لا توجد خيارات متاحة'}
                                        </Text>
                                    </View>
                                }
                                onEndReached={handleLoadMore}
                                onEndReachedThreshold={0.5}
                                ListFooterComponent={
                                    loadingMore ? (
                                        <ActivityIndicator style={{ padding: 20 }} color={colors.primary} />
                                    ) : null
                                }
                                style={styles.flatList}
                                contentContainerStyle={styles.flatListContent}
                                showsVerticalScrollIndicator={true}
                                keyboardShouldPersistTaps="handled"
                            />
                        )}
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
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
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
    loadingContainer: {
        padding: spacing.xl,
        alignItems: 'center',
    },
    flatList: {
        flex: 1,
    },
    flatListContent: {
        paddingBottom: spacing.xl,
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
