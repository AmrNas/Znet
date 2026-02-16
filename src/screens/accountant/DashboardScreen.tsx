/**
 * Accountant Dashboard Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
  InfoCard,
  NetworkError,
  Text,
} from '../../components';
import { getQuerySummary, QuerySummary } from '../../api/admin';
import { spacing, colors } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { screenStyles } from '../../styles/screenStyles';

export const AccountantDashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // Use unified /query/summary endpoint
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['query-summary'],
    queryFn: () => getQuerySummary(),
  });

  const summary: QuerySummary | null = data?.data || null;
  const exchangeRate = summary?.exchangeRate?.new;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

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
        subtitle="نظرة عامة على المالية"
      />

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
        <StatCard
          icon="💰"
          title="إجمالي الإيرادات"
          value={formatCurrency(summary?.financialStats?.all?.amountUSD || 0, 'USD', true)}
          currencySymbol="$"
          label="دولار أمريكي"
          variant="success"
          style={styles.statCard}
          index={0}
        />
        <StatCard
          icon="📅"
          title="إيرادات الشهر"
          value={formatCurrency(summary?.financialStats?.thisMonth?.amountUSD || 0, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="success"
          style={styles.statCard}
          index={1}
        />
        <StatCard
          icon="✔️"
          title="المدفوعات المسوّاة"
          value={formatCurrency(summary?.financialStats?.paymentStats?.settled?.amountUSD || 0, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="success"
          style={styles.statCard}
          index={2}
        />
        <StatCard
          icon="⏳"
          title="المدفوعات المعلقة"
          value={formatCurrency(summary?.financialStats?.paymentStats?.unsettled?.amountUSD || 0, 'USD', true)}
          currencySymbol="$"
          label="دولار"
          variant="warning"
          style={styles.statCard}
          index={3}
        />
        <StatCard
          icon="💳"
          title="إجمالي المدفوعات"
          value={summary?.financialStats?.all?.count || 0}
          label="دفعة"
          variant="default"
          style={styles.statCard}
          index={4}
        />
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={summary?.subscribers?.total || 0}
          label="مشترك"
          variant="default"
          style={styles.statCard}
          index={5}
        />
        <StatCard
          icon="⚠️"
          title="غير المدفوعين"
          value={summary?.subscribers?.unpaid || 0}
          label="مشترك"
          variant="error"
          style={styles.statCard}
          index={6}
        />
        <StatCard
          icon="🤝"
          title="إجمالي الوكلاء"
          value={summary?.agents?.total || 0}
          label="وكيل"
          variant="default"
          style={styles.statCard}
          index={7}
        />
        <StatCard
          icon="📊"
          title="إجمالي المناطق"
          value={summary?.areas?.total || 0}
          label="منطقة"
          variant="default"
          style={styles.statCard}
          index={8}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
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
  exchangeRateSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  exchangeRateCard: {
    marginBottom: 0,
  },
  headerButton: {
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  headerButtonText: {
    color: colors.primary,
    fontFamily: 'Tajawal-Bold',
    fontSize: 14,
  },
});

