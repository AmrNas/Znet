/**
 * Agent Settlement Screen - Unified with reusable components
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
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
} from '../../components';
import { getAgentSettlementSummary, getAgentSettlements, AgentSettlement } from '../../api/settlements';
import { colors, spacing } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AgentSettlementScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data: summaryData, refetch: refetchSummary } = useQuery({
    queryKey: ['agent-settlement-summary'],
    queryFn: () => getAgentSettlementSummary(),
  });

  const { data: settlementsData, refetch: refetchSettlements } = useQuery({
    queryKey: ['agent-settlements'],
    queryFn: () => getAgentSettlements(),
  });

  const summary = summaryData?.data;
  const settlements: AgentSettlement[] = settlementsData?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchSettlements()]);
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'marked':
        return colors.secondary;
      case 'pending':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'مكتمل';
      case 'marked':
        return 'محدد';
      case 'pending':
        return 'معلق';
      default:
        return status;
    }
  };

  const renderSettlement = (item: AgentSettlement) => (
    <ListItemWithAction
      title={formatDate(item.settlementDate)}
      subtitle={item.markedAt ? `تم التحديد: ${formatDate(item.markedAt)}` : 'في انتظار التحديد'}
      icon="📊"
      status={{
        label: getStatusLabel(item.status),
        color: getStatusColor(item.status),
      }}
      rightContent={
        <StatusBadge
          label={formatCurrency(item.amount, item.currency)}
          color={colors.secondary}
        />
      }
    />
  );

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
        title="التسويات"
        subtitle="عرض تسوياتك ورصيدك الحالي"
      />

      <View style={styles.statsGrid}>
        <StatCard
          icon="💰"
          title="الرصيد الحالي"
          value={summary?.currentBalance || 0}
          label="دولار"
          variant="success"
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
          icon="📊"
          title="إجمالي التسويات"
          value={summary?.totalSettlements || 0}
          label="تسوية"
          variant="default"
          style={styles.statCard}
        />
      </View>

      {summary?.lastSettlementDate && (
        <InfoCard
          label="تاريخ آخر تسوية"
          value={formatDate(summary.lastSettlementDate)}
          icon="📅"
          style={styles.infoCard}
        />
      )}

      <View style={styles.settlementsSection}>
        <ListPageTemplate
          title="سجل التسويات"
          subtitle="جميع التسويات المسجلة"
          data={settlements}
          renderItem={renderSettlement}
          keyExtractor={(item) => item._id}
          showHeader={false}
          emptyIcon="📊"
          emptyTitle="لا توجد تسويات"
          emptyMessage="لا توجد تسويات مسجلة حتى الآن"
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
    marginBottom: spacing.lg,
  },
  statCard: {
    width: '48%',
    minWidth: 150,
  },
  infoCard: {
    marginBottom: spacing.lg,
  },
  settlementsSection: {
    marginTop: spacing.lg,
  },
});

