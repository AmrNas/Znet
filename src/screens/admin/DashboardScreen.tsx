/**
 * Admin Dashboard Screen - Based on Template Design
 * Unified with reusable components
 */
import React, { useState, useMemo, useCallback } from 'react';
import { View, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
  Text,
  Button,
} from '../../components';
import { getStatistics, Statistics } from '../../api/admin';
import { colors, spacing } from '../../theme';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-statistics'],
    queryFn: () => getStatistics(),
  });

  const statistics: Statistics | null = data?.data || null;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleSearchPress = useCallback(() => {
    (navigation as any).navigate('GlobalSearch');
  }, [navigation]);

  const statCards = useMemo(() => {
    if (!statistics) return null;
    
    return (
      <>
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={statistics.totalSubscribers || 0}
          label="مشترك نشط"
          variant="default"
          style={styles.statCard}
        />
        <StatCard
          icon="✅"
          title="المشتركين النشطين"
          value={statistics.activeSubscribers || 0}
          label="مشترك نشط"
          variant="success"
          style={styles.statCard}
        />
        <StatCard
          icon="🤝"
          title="إجمالي الوكلاء"
          value={statistics.totalAgents || 0}
          label="وكيل"
          variant="default"
          style={styles.statCard}
        />
        <StatCard
          icon="💰"
          title="إجمالي الإيرادات"
          value={statistics.totalRevenue?.toLocaleString() || '0'}
          label="دولار"
          variant="success"
          style={styles.statCard}
        />
        <StatCard
          icon="⏳"
          title="المدفوعات المعلقة"
          value={statistics.pendingPayments || 0}
          label="دفعة"
          variant="warning"
          style={styles.statCard}
        />
        <StatCard
          icon="⚠️"
          title="المشتركين المتأخرين"
          value={statistics.overdueSubscribers || 0}
          label="مشترك"
          variant="error"
          style={styles.statCard}
        />
      </>
    );
  }, [statistics]);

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
        subtitle="نظرة عامة على النظام"
        rightAction={
          <Button
            title=""
            onPress={handleSearchPress}
            variant="primary"
            icon={<Text style={styles.searchIcon}>🔍</Text>}
            style={styles.searchButton}
          />
        }
      />

      <View style={styles.statsGrid}>
        {statCards}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
  },
  searchButton: {
    width: 48,
    height: 48,
    minHeight: 48,
    marginLeft: spacing.md,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  searchIcon: {
    fontSize: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
  },
});

