/**
 * List Page Template - Unified list page structure
 * قالب صفحة قائمة موحد
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ScreenContainer } from '../components/common/ScreenContainer';
import { PageHeader } from '../components/layout/PageHeader';
import { ActionButton } from '../components/layout/ActionButton';
import { SearchBar } from '../components/common/SearchBar';
import { ListContainer } from '../components/list/ListContainer';
import { PaginationControls } from '../components/common/PaginationControls';
import { colors, spacing } from '../theme';

interface FilterProps {
  onFilterPress?: () => void;
  showFilterButton?: boolean;
}

interface ListPageTemplateProps<T> {
  title: string;
  subtitle?: string;
  showAddButton?: boolean;
  onAddPress?: () => void;
  data: T[];
  renderItem: (item: T, index: number) => React.ReactElement | null;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  searchPlaceholder?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  emptyIcon?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  keyExtractor?: (item: T, index: number) => string;
  showFilterButton?: boolean;
  onFilterPress?: () => void;
  children?: React.ReactNode;
}

export function ListPageTemplate<T>({
  title,
  subtitle,
  showAddButton = true,
  onAddPress,
  data,
  renderItem,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'البحث...',
  refreshing = false,
  onRefresh,
  currentPage,
  totalPages,
  onPageChange,
  emptyIcon,
  emptyTitle,
  emptyMessage,
  keyExtractor,
  showFilterButton = false,
  onFilterPress,
  children,
}: ListPageTemplateProps<T>) {
  return (
    <ScreenContainer>
      <PageHeader
        title={title}
        subtitle={subtitle}
        rightAction={
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {onFilterPress && showFilterButton && (
              <ActionButton
                onPress={onFilterPress}
                variant="secondary"
                icon="filter"
                compact
              />
            )}
            {onAddPress && showAddButton && (
              <ActionButton
                onPress={onAddPress}
                variant="primary"
                compact
              />
            )}
          </View>
        }
      />

      {onSearchChange !== undefined && (
        <View style={styles.searchContainer}>
          <SearchBar
            value={searchValue}
            onChangeText={onSearchChange}
            placeholder={searchPlaceholder}
          />
        </View>
      )}

      <ListContainer
        data={data}
        renderItem={({ item, index }) => renderItem(item, index)}
        keyExtractor={keyExtractor || ((item, index) => `item-${index}`)}
        emptyIcon={emptyIcon}
        emptyTitle={emptyTitle}
        emptyMessage={emptyMessage}
        refreshing={refreshing}
        onRefresh={onRefresh}
        containerStyle={{ backgroundColor: 'transparent' }}
      />

      {currentPage !== undefined && totalPages !== undefined && onPageChange && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          isLoading={refreshing}
        />
      )}

      {children}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: spacing.base,    // 16px
    paddingVertical: spacing.md,        // 12px
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});

