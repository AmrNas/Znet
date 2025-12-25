/**
 * Accountant Dashboard Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
} from '../../components';
import { getStatistics } from '../../api/admin';
import { spacing } from '../../theme';

export const AccountantDashboardScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data: statistics, isLoading, refetch } = useQuery({
    queryKey: ['accountant-statistics'],
    queryFn: () => getStatistics(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !statistics) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        refreshControl: (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ),
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="لوحة التحكم"
        subtitle="نظرة عامة على المالية"
      />
      <View style={styles.statsGrid}>
        <StatCard
          icon="💰"
          title="إجمالي المدفوعات"
          value={statistics?.data?.totalRevenue || 0}
          label="دولار أمريكي"
          variant="success"
          style={styles.statCard}
        />
        <StatCard
          icon="⏳"
          title="مدفوعات معلقة"
          value={statistics?.data?.pendingPayments || 0}
          label="دفعة"
          variant="warning"
          style={styles.statCard}
        />
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={statistics?.data?.totalSubscribers || 0}
          label="مشترك"
          variant="default"
          style={styles.statCard}
        />
        <StatCard
          icon="🤝"
          title="إجمالي الوكلاء"
          value={statistics?.data?.totalAgents || 0}
          label="وكيل"
          variant="default"
          style={styles.statCard}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  statCard: {
    width: '48%',
    minWidth: 150,
  },
});

