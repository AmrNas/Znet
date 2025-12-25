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
} from '../../components';
import { getAgentSubscribers } from '../../api/agent';
import { getAgentPayments } from '../../api/payments';
import { spacing } from '../../theme';

export const AgentDashboardScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data: subscribersData, refetch: refetchSubscribers } = useQuery({
    queryKey: ['agent-subscribers'],
    queryFn: () => getAgentSubscribers(1),
  });

  const { data: paymentsData, refetch: refetchPayments } = useQuery({
    queryKey: ['agent-payments'],
    queryFn: () => getAgentPayments(1),
  });

  const subscribers = subscribersData?.data || [];
  const payments = paymentsData?.data || [];

  const totalSubscribers = subscribers.length;
  const paidSubscribers = subscribers.filter((s) => s.status === 'paid').length;
  const unpaidSubscribers = subscribers.filter((s) => s.status === 'unpaid').length;
  const overdueSubscribers = subscribers.filter((s) => s.status === 'overdue').length;
  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSubscribers(), refetchPayments()]);
    setRefreshing(false);
  };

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
        subtitle="نظرة عامة على نشاطك"
      />
      <View style={styles.statsGrid}>
        <StatCard
          icon="👥"
          title="إجمالي المشتركين"
          value={totalSubscribers}
          label="مشترك"
          variant="default"
          style={styles.statCard}
        />
        <StatCard
          icon="✅"
          title="المشتركين المدفوعين"
          value={paidSubscribers}
          label="مشترك"
          variant="success"
          style={styles.statCard}
        />
        <StatCard
          icon="⏳"
          title="المشتركين غير المدفوعين"
          value={unpaidSubscribers}
          label="مشترك"
          variant="warning"
          style={styles.statCard}
        />
        <StatCard
          icon="⚠️"
          title="المشتركين المتأخرين"
          value={overdueSubscribers}
          label="مشترك"
          variant="error"
          style={styles.statCard}
        />
        <StatCard
          icon="💰"
          title="إجمالي المدفوعات"
          value={totalPayments}
          label="دولار"
          variant="success"
          style={styles.statCard}
        />
        <StatCard
          icon="📊"
          title="عدد المدفوعات"
          value={payments.length}
          label="دفعة"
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

