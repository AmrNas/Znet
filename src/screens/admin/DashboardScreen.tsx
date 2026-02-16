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
  SearchBarButton,
  InfoCard,
  SectionHeader,
  NetworkError,
} from '../../components';
import { getQuerySummary, QuerySummary } from '../../api/admin';
import { colors, spacing } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { screenStyles } from '../../styles/screenStyles';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // Use unified /query/summary endpoint
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['query-summary'],
    queryFn: () => getQuerySummary(),
  });

  const summary: QuerySummary | null = data?.data || null;
  const exchangeRate = summary?.exchangeRate?.new;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleSearchPress = useCallback(() => {
    (navigation as any).navigate('GlobalSearch');
  }, [navigation]);

  const statCards = useMemo(() => {
    if (!summary) return null;

    // Extract values from unified summary structure
    const totalSubscribers = summary.subscribers?.total || 0;
    const activeSubscribers = summary.subscribers?.active || 0;
    const unpaidSubscribers = summary.subscribers?.unpaid || 0;
    const totalAgents = summary.agents?.total || 0;
    const totalAccountants = summary.accountants?.total || 0;
    const totalRevenue = summary.financialStats?.all?.amountUSD || 0;
    const monthlyRevenue = summary.financialStats?.thisMonth?.amountUSD || 0;
    const settledPayments = summary.financialStats?.paymentStats?.settled?.amountUSD || 0;
    const unsettledPayments = summary.financialStats?.paymentStats?.unsettled?.amountUSD || 0;
    const totalPlans = summary.plans?.total || 0;
    const totalAreas = summary.areas?.total || 0;
    const totalTowers = summary.towers?.total || 0;

    return (
      <>
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={totalSubscribers}
          label="مشترك"
          variant="default"
          style={styles.statCard}
          index={0}
        />
        <StatCard
          icon="✅"
          title="المشتركين النشطين"
          value={activeSubscribers}
          label="مشترك"
          variant="success"
          style={styles.statCard}
          index={1}
        />
        <StatCard
          icon="⚠️"
          title="غير المدفوعين"
          value={unpaidSubscribers}
          label="مشترك"
          variant="error"
          style={styles.statCard}
          index={2}
        />
        <StatCard
          icon="🤝"
          title="إجمالي الوكلاء"
          value={totalAgents}
          label="وكيل"
          variant="default"
          style={styles.statCard}
          index={3}
        />
        <StatCard
          icon="🧮"
          title="إجمالي المحاسبين"
          value={totalAccountants}
          label="محاسب"
          variant="default"
          style={styles.statCard}
          index={4}
        />
        <StatCard
          icon="💰"
          title="إجمالي الإيرادات"
          value={formatCurrency(totalRevenue, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="success"
          style={styles.statCard}
          index={5}
        />
        <StatCard
          icon="📅"
          title="إيرادات الشهر"
          value={formatCurrency(monthlyRevenue, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="success"
          style={styles.statCard}
          index={6}
        />
        <StatCard
          icon="✔️"
          title="المدفوعات المسوّاة"
          value={formatCurrency(settledPayments, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="success"
          style={styles.statCard}
          index={7}
        />
        <StatCard
          icon="⏳"
          title="المدفوعات المعلقة"
          value={formatCurrency(unsettledPayments, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="warning"
          style={styles.statCard}
          index={8}
        />
        <StatCard
          icon="📦"
          title="إجمالي الباقات"
          value={totalPlans}
          label="باقة"
          variant="default"
          style={styles.statCard}
          index={9}
        />
        <StatCard
          icon="📍"
          title="إجمالي المناطق"
          value={totalAreas}
          label="منطقة"
          variant="default"
          style={styles.statCard}
          index={10}
        />
        <StatCard
          icon="🏗️"
          title="إجمالي الأبراج"
          value={totalTowers}
          label="برج"
          variant="default"
          style={styles.statCard}
          index={11}
        />
      </>
    );
  }, [summary]);

  // Show loading spinner on initial load
  if (isLoading && !summary) {
    return <LoadingSpinner fullScreen />;
  }

  // Show network error with retry button
  if (isError && !summary) {
    return (
      <NetworkError
        onRetry={() => refetch()}
        isLoading={isFetching}
      />
    );
  }

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        refreshControl: (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        ),
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <PageHeader
        title="لوحة التحكم"
        subtitle="نظرة عامة على النظام"
      />

      <View style={styles.searchContainer}>
        <SearchBarButton
          placeholder="بحث في النظام..."
          onPress={handleSearchPress}
        />
      </View>

      {/* Exchange Rate Card */}
      {exchangeRate && (
        <View style={styles.exchangeRateSection}>
          <InfoCard
            label="سعر الصرف (جديد / قديم)"
            value={`${exchangeRate.toLocaleString()} / ${(exchangeRate * 100).toLocaleString()} ل.س`}
            icon="💱"
            style={styles.exchangeRateCard}
          />
        </View>
      )}

      <View style={styles.statsGrid}>
        {statCards}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    marginTop: spacing.md,              // 12px
    marginBottom: spacing.md,           // 12px
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.base,            // 16px
    gap: spacing.md,                    // 12px
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.sm,           // 8px
  },
  exchangeRateSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  exchangeRateCard: {
    marginBottom: 0,
  },
});

