/**
 * List Container Component - Unified list wrapper
 * حاوية قائمة موحدة
 */
import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  FlatListProps,
  RefreshControl,
  ViewStyle,
} from 'react-native';
import { colors, spacing } from '../../theme';
import { EmptyState } from '../common/EmptyState';

interface ListContainerProps<T> extends Omit<FlatListProps<T>, 'data'> {
  data: T[];
  emptyIcon?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  containerStyle?: ViewStyle;
}

export function ListContainer<T>({
  data,
  emptyIcon = '📋',
  emptyTitle = 'لا توجد بيانات',
  emptyMessage = 'لا توجد عناصر لعرضها',
  refreshing = false,
  onRefresh,
  containerStyle,
  ListEmptyComponent,
  ...flatListProps
}: ListContainerProps<T>) {
  const defaultEmptyComponent = (
    <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage} />
  );

  return (
    <View style={[styles.container, containerStyle]}>
      <FlatList
        data={data}
        keyExtractor={(item, index) => `item-${index}`}
        contentContainerStyle={styles.listContent}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : undefined
        }
        ListEmptyComponent={ListEmptyComponent || defaultEmptyComponent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
        getItemLayout={undefined}
        {...flatListProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
});

