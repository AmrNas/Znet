/**
 * Financial Reports Screen for Accountant - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
  SectionHeader,
  InfoCard,
  ListItemWithAction,
  SelectInput,
} from '../../components';
import { getAccountantSummary, getAccountantAgents, AccountantAgent } from '../../api/accountant';
import { colors, spacing } from '../../theme';
import { formatDate } from '../../utils/formatters';

export const FinancialReportsScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'month' | 'quarter' | 'year'>('all');

  const { data: summaryData, isLoading: summaryLoading, refetch: refetchSummary } = useQuery({
    queryKey: ['accountant-summary', selectedPeriod],
    queryFn: () => getAccountantSummary(),
  });

  const { data: agentsData, isLoading: agentsLoading, refetch: refetchAgents } = useQuery({
    queryKey: ['accountant-agents'],
    queryFn: () => getAccountantAgents(1),
  });

  const summary = summaryData?.data;
  const agents: AccountantAgent[] = agentsData?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchAgents()]);
    setRefreshing(false);
  };

  const isLoading = summaryLoading || agentsLoading;

  // Sort agents by revenue (descending)
  const sortedAgents = [...agents].sort((a, b) => b.totalRevenue - a.totalRevenue);

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        refreshControl: <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />,
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="التقارير المالية"
        subtitle="تقارير مالية مفصلة وإحصائيات الوكلاء"
      />

      <View style={styles.controls}>
        <SelectInput
          label="الفترة الزمنية"
          value={selectedPeriod}
          options={[
            { label: 'الكل', value: 'all' },
            { label: 'شهري', value: 'month' },
            { label: 'ربع سنوي', value: 'quarter' },
            { label: 'سنوي', value: 'year' },
          ]}
          onSelect={(value) => setSelectedPeriod(value as any)}
        />
      </View>

      {isLoading && !summary ? (
        <LoadingSpinner />
      ) : (
        <>
          <View style={styles.section}>
            <SectionHeader title="ملخص مالي" />
            <View style={styles.statsGrid}>
              <StatCard
                icon="💰"
                title="إجمالي الإيرادات"
                value={summary?.totalRevenue?.toLocaleString() || '0'}
                label="دولار"
                variant="success"
                style={styles.statCard}
              />
              <StatCard
                icon="💳"
                title="إجمالي المدفوعات"
                value={summary?.totalPayments || 0}
                label="دفعة"
                variant="default"
                style={styles.statCard}
              />
              <StatCard
                icon="📊"
                title="متوسط الدفعة"
                value={summary?.averagePayment?.toLocaleString() || '0'}
                label="دولار"
                variant="default"
                style={styles.statCard}
              />
              <StatCard
                icon="⏳"
                title="تسويات معلقة"
                value={summary?.pendingSettlements || 0}
                label="تسوية"
                variant="warning"
                style={styles.statCard}
              />
              <StatCard
                icon="✅"
                title="تسويات مكتملة"
                value={summary?.completedSettlements || 0}
                label="تسوية"
                variant="success"
                style={styles.statCard}
              />
              <StatCard
                icon="👥"
                title="إجمالي المشتركين"
                value={summary?.totalSubscribers || 0}
                label="مشترك"
                variant="default"
                style={styles.statCard}
              />
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeader title={`أداء الوكلاء (${agents.length})`} />
            {sortedAgents.length > 0 ? (
              sortedAgents.map((agent) => (
                <ListItemWithAction
                  key={agent._id}
                  title={agent.name}
                  subtitle={`${agent.totalSubscribers} مشترك • ${agent.totalPayments} دفعة`}
                  icon="🤝"
                  status={
                    agent.pendingBalance > 0
                      ? { label: `رصيد: ${agent.pendingBalance.toLocaleString()} $`, color: colors.warning }
                      : { label: 'مكتمل', color: colors.success }
                  }
                  style={styles.agentCard}
                />
              ))
            ) : (
              <InfoCard
                label="لا توجد بيانات"
                value="لا يوجد وكلاء لعرضهم"
                icon="ℹ️"
                style={styles.emptyCard}
              />
            )}
          </View>

          {summary?.revenueByMonth && summary.revenueByMonth.length > 0 && (
            <View style={styles.section}>
              <SectionHeader title="الإيرادات الشهرية" />
              {summary.revenueByMonth.map((month, index) => (
                <InfoCard
                  key={index}
                  label={month.month}
                  value={`${month.revenue.toLocaleString()} $ • ${month.payments} دفعة`}
                  icon="📅"
                  style={styles.monthCard}
                />
              ))}
            </View>
          )}
        </>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  controls: {
    marginBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
  },
  agentCard: {
    marginBottom: spacing.md,
  },
  emptyCard: {
    marginTop: spacing.lg,
  },
  monthCard: {
    marginBottom: spacing.md,
  },
});

