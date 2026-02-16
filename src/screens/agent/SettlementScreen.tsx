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
  ListContainer,
  ListItemWithAction,
  StatusBadge,
  EmptyState,
} from '../../components';
import { getAgentSettlementSummary, getAgentSettlements, AgentSettlement } from '../../api/settlements';
import { colors, spacing } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { screenStyles } from '../../styles/screenStyles';
import { extractArrayData, extractObjectData } from '../../utils/apiResponse';

export const AgentSettlementScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const { data: summaryData, isLoading: isLoadingSummary, refetch: refetchSummary } = useQuery({
    queryKey: ['agent-settlement-summary'],
    queryFn: () => getAgentSettlementSummary(),
    staleTime: 30000, // Cache for 30 seconds
    gcTime: 300000, // Keep in cache for 5 minutes
  });

  const { data: settlementsData, isLoading: isLoadingSettlements, refetch: refetchSettlements } = useQuery({
    queryKey: ['agent-settlements'],
    queryFn: () => getAgentSettlements(),
    staleTime: 30000, // Cache for 30 seconds
    gcTime: 300000, // Keep in cache for 5 minutes
  });

  const summary = extractObjectData(summaryData);
  const settlements = extractArrayData<AgentSettlement>(settlementsData);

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
      subtitle={item.markedAt ? `التاريخ: ${formatDate(item.markedAt)}` : 'في انتظار التحديد'}
      icon="📊"
      status={{
        label: getStatusLabel(item.status),
        color: getStatusColor(item.status),
      }}
      rightComponent={
        <StatusBadge
          label={formatCurrency(item.amount, item.currency, true)}
          color={colors.secondary}
        />
      }
    />
  );

  if (isLoadingSummary && isLoadingSettlements && !summary && settlements.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer>
      <PageHeader
        title="التسويات"
        subtitle="عرض تسوياتك ورصيدك الحالي"
      />

      <ListContainer
        data={settlements}
        renderItem={({ item }) => renderSettlement(item)}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <>
            <View style={styles.statsGrid}>
              <StatCard
                icon="💰"
                title="الرصيد الحالي"
                value={formatCurrency(summary?.currentBalance || 0, 'USD', true)}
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
                style={styles.infoCard}
              />
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <EmptyState
              icon="📊"
              title="لا توجد تسويات"
              message="لا توجد تسويات مسجلة حتى الآن"
            />
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.base,
  },
  statCard: {
    width: '48%',
    minWidth: 150,
  },
  infoCard: {
    marginBottom: spacing.lg,
    marginHorizontal: spacing.base,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  emptyContainer: {
    paddingVertical: spacing.xl,
  },
});

