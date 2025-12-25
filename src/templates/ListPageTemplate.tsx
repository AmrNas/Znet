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
import { colors, spacing } from '../theme';

interface ListPageTemplateProps<T> {
  title: string;
  subtitle?: string;
  addButtonTitle?: string;
  onAddPress?: () => void;
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  searchPlaceholder?: string;
  showFilter?: boolean;
  onFilterPress?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  emptyIcon?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  keyExtractor?: (item: T, index: number) => string;
}

export function ListPageTemplate<T>({
  title,
  subtitle,
  addButtonTitle = '+ إضافة',
  onAddPress,
  data,
  renderItem,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'البحث...',
  showFilter = false,
  onFilterPress,
  refreshing = false,
  onRefresh,
  emptyIcon,
  emptyTitle,
  emptyMessage,
  keyExtractor,
}: ListPageTemplateProps<T>) {
  return (
    <ScreenContainer>
      <PageHeader
        title={title}
        subtitle={subtitle}
        rightAction={
          onAddPress ? (
            <ActionButton
              title={addButtonTitle}
              onPress={onAddPress}
              variant="primary"
              compact
            />
          ) : undefined
        }
      />

      {(searchValue !== undefined || showFilter) && (
        <View style={styles.searchContainer}>
          <SearchBar
            value={searchValue || ''}
            onChangeText={onSearchChange || (() => {})}
            placeholder={searchPlaceholder}
            onFilterPress={onFilterPress}
            showFilter={showFilter}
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
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent,
  },
});

