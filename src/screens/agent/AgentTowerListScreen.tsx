/**
 * Agent Tower List Screen - For agents with canViewTowers permission
 * Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
} from '../../components';
import { getAgentTowers } from '../../api/agent';
import { Tower } from '../../api/towers';
import { colors, typography } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

export const AgentTowerListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['agent-towers', page],
    queryFn: () => getAgentTowers(page),
  });

  // Extract towers from paginated response (handles field selector variations)
  const towers: Tower[] = extractArrayData<Tower>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1); // Reset to first page on refresh
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const renderTower = (item: Tower) => {
    const sectionsCount = item.sections?.length || 0;

    return (
      <View style={styles.card}>
        {/* Header: Name and Section Count */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.badge, { backgroundColor: sectionsCount > 0 ? colors.success + '15' : colors.textSecondary + '15' }]}>
            <Text style={[styles.badgeText, { color: sectionsCount > 0 ? colors.success : colors.textSecondary }]}>
              {sectionsCount > 0 ? `${sectionsCount} قسم` : 'لا يوجد أقسام'}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          {/* Location / Area */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.detailText}>
              {item.area?.name || 'غير محدد'}
            </Text>
          </View>

          {/* Capacity */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📶</Text>
            <Text style={styles.detailText}>
              {item.capacity ? `سعة: ${item.capacity}` : 'السعة غير محددة'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading && towers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الأبراج"
      subtitle="عرض جميع الأبراج المتاحة"
      showAddButton={false}
      data={towers}
      renderItem={renderTower}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      emptyIcon="🏗️"
      emptyTitle="لا توجد أبراج"
      emptyMessage="لا توجد أبراج متاحة للعرض"
    />
  );
};


const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.regular,
    flex: 1,
  },
});
