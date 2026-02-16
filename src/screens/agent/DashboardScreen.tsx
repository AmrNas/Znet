/**
 * Agent Dashboard Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
  InfoCard,
  NetworkError,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getAgentSubscribers, getAgentNotPaidSubscribers } from '../../api/agent';
import { getSettings } from '../../api/settings';
import { getAgentPayments } from '../../api/payments';
import { useAuthStore } from '../../store/authStore';
import { getMe, User } from '../../api/auth';
import { spacing, colors, typography, borderRadius } from '../../theme';
import { extractArrayData, extractObjectData } from '../../utils/apiResponse';
import { formatCurrency } from '../../utils/formatters';
import { Subscriber } from '../../api/subscribers';
import { Payment } from '../../api/payments';
import { screenStyles } from '../../styles/screenStyles';

export const AgentDashboardScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuthStore();

  // Fetch all subscribers (multiple pages if needed)
  const fetchAllSubscribers = async () => {
    let allSubscribers: Subscriber[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await getAgentSubscribers(page);
      const pageSubscribers = extractArrayData<Subscriber>(response);
      if (pageSubscribers.length > 0) {
        allSubscribers = [...allSubscribers, ...pageSubscribers];
        page++;
        // If we got less than expected, we've reached the end
        hasMore = pageSubscribers.length >= 10; // Assuming 10 per page
      } else {
        hasMore = false;
      }
    }

    return allSubscribers;
  };

  const { data: subscribersData, isLoading: isLoadingSubscribers, isError: isSubscribersError, isFetching: isFetchingSubscribers, refetch: refetchSubscribers } = useQuery({
    queryKey: ['agent-subscribers-all'],
    queryFn: fetchAllSubscribers,
  });

  // Fetch all not paid subscribers (multiple pages if needed)
  const fetchAllNotPaidSubscribers = async () => {
    let allNotPaidSubscribers: Subscriber[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const response = await getAgentNotPaidSubscribers(page);
      const pageSubscribers = extractArrayData<Subscriber>(response);
      if (pageSubscribers.length > 0) {
        allNotPaidSubscribers = [...allNotPaidSubscribers, ...pageSubscribers];
        page++;
        // If we got less than expected, we've reached the end
        hasMore = pageSubscribers.length >= 10; // Assuming 10 per page
      } else {
        hasMore = false;
      }
    }

    return allNotPaidSubscribers;
  };

  const { data: notPaidSubscribersData, isLoading: isLoadingNotPaid, refetch: refetchNotPaid } = useQuery({
    queryKey: ['agent-not-paid-subscribers-all'],
    queryFn: fetchAllNotPaidSubscribers,
  });

  // Fetch exchange rate
  const { data: settingsData, isLoading: isLoadingSettings, refetch: refetchSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => getSettings(),
    staleTime: 0, // Always consider data stale to ensure fresh data
  });

  // Fetch payments (first page only for summary)
  const { data: paymentsData, isLoading: isLoadingPayments, refetch: refetchPayments } = useQuery({
    queryKey: ['agent-payments-summary'],
    queryFn: () => getAgentPayments(1),
  });

  // Fetch current user profile to get fresh balance and commission rate
  const { data: profileData, isLoading: isLoadingProfile, refetch: refetchProfile } = useQuery({
    queryKey: ['agent-profile'],
    queryFn: () => getMe(),
  });

  // Extract subscribers, settings, and payments
  const subscribers: Subscriber[] = subscribersData || [];
  const notPaidSubscribers: Subscriber[] = notPaidSubscribersData || [];
  const settings = extractObjectData(settingsData);
  const exchangeRate = settings?.exchangeRate;

  const profile = extractObjectData<User>(profileData);
  const currentBalanceUSD = profile?.currentBalance ?? user?.currentBalance;
  const commissionRate = profile?.commissionRate ?? user?.commissionRate ?? 0;
  const collect = (currentBalanceUSD || 0) * (commissionRate / 100);

  const payments: Payment[] = extractArrayData<Payment>(paymentsData);

  // Show loading only on initial load
  const isLoading = (isLoadingSubscribers || isLoadingNotPaid || isLoadingSettings || isLoadingPayments || isLoadingProfile) && subscribers.length === 0;

  // Calculate statistics using accurate data from API
  const totalSubscribers = subscribers.length;
  const unpaidSubscribersCount = notPaidSubscribers.length;
  const paidSubscribers = totalSubscribers - unpaidSubscribersCount;
  // Overdue subscribers are those in notPaidSubscribers with overdue status
  const overdueSubscribers = notPaidSubscribers.filter((s) => s.status === 'overdue').length;

  // Calculate payment statistics
  const totalPayments = payments.length;
  const totalAmountUSD = payments.reduce((sum, p) => sum + (p.amountUSD || p.amount || 0), 0);
  const lastPayment = payments.length > 0 ? payments[0] : null; // Assuming sorted by date desc

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refetchSubscribers(),
      refetchNotPaid(),
      refetchSettings(),
      refetchPayments(),
      refetchProfile()
    ]);
    setRefreshing(false);
  };

  // Show loading spinner on initial load
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  // Show network error with retry button
  if (isSubscribersError && subscribers.length === 0) {
    return (
      <NetworkError
        onRetry={() => onRefresh()}
        isLoading={isFetchingSubscribers}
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
        subtitle="نظرة عامة على نشاطك"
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
          icon="💵"
          title="الرصيد الحالي"
          value={formatCurrency(currentBalanceUSD || 0, 'USD', true)}
          currencySymbol="$"
          variant="default"
          style={styles.statCard}
          index={0}
        />
        <StatCard
          icon="📈"
          title="نسبة العمولة"
          value={commissionRate}
          currencySymbol="%"
          variant="warning"
          style={styles.statCard}
          index={1}
        />
        <StatCard
          icon="💰"
          title="العمولة المستحقة"
          value={formatCurrency(collect, 'USD', true)}
          currencySymbol="$"
          variant="success"
          style={styles.statCard}
          index={2}
        />
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={totalSubscribers}
          label="مشترك"
          variant="default"
          style={styles.statCard}
          index={3}
        />
        <StatCard
          icon="✅"
          title="المشتركين المدفوعين"
          value={paidSubscribers}
          label="مشترك"
          variant="success"
          style={styles.statCard}
          index={4}
        />
        <StatCard
          icon="⚠️"
          title="المشتركين المتأخرين"
          value={overdueSubscribers}
          label="مشترك"
          variant="error"
          style={styles.statCard}
          index={5}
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
    marginTop: spacing.md,
  },
  statCard: {
    width: '48%',
    minWidth: 150,
  },
  exchangeRateSection: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  exchangeRateCard: {
    marginBottom: 0,
  },
  balanceSection: {
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  balanceCard: {
    marginBottom: 0,
  },
  balanceValues: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    marginTop: spacing.xs,
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  balanceItem: {
    flex: 1,
    minWidth: '30%',
    maxWidth: '32%',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    marginHorizontal: spacing.xs / 2,
    marginBottom: spacing.xs,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceItemUSD: {
    backgroundColor: colors.successBg,
    borderColor: colors.success + '30',
  },
  balanceItemSPNew: {
    backgroundColor: colors.infoBg,
    borderColor: colors.info + '30',
  },
  balanceItemSPOld: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warning + '30',
  },
  balanceIcon: {
    fontSize: 20,
    marginBottom: spacing.xs,
  },
  balanceItemText: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 12,
    marginBottom: 2,
  },
  balanceAmount: {
    fontSize: 14,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 18,
  },
});

