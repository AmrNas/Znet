/**
 * Accountant Agents Screen - Display all agents with payment details
 */
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
} from '../../components';
import { getAccountantAgents, AccountantAgent } from '../../api/accountant';
import { colors, spacing } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

export const AccountantAgentsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-agents', page],
    queryFn: async () => {
      const result = await getAccountantAgents(page);
      return result;
    },
  });

  // Extract settlements from paginated response (API returns Settlements, not Agents directly)
  const settlements = extractArrayData<any>(data);

  // Transform settlements to agents format
  // Each settlement contains: agent, totalCollected, payments, paymentReceived, marked
  // Group by agent to avoid duplicates (multiple settlements per agent)
  const agentsMap = new Map<string, AccountantAgent>();

  settlements.forEach((settlement: any) => {
    const agent = settlement.agent || {};
    const agentId = agent._id;

    if (!agentId) return;

    const payments = settlement.payments || [];
    const settlementRevenue = payments.reduce((sum: number, p: any) => sum + (p.amountUSD || 0), 0);
    const settlementPayments = payments.length;

    // Get total subscribers from agent's assignedAreas
    const totalSubscribers = agent.assignedAreas?.reduce(
      (sum: number, area: any) => sum + (area.subscribersCount || 0),
      0
    ) || 0;

    if (agentsMap.has(agentId)) {
      // Update existing agent with aggregated data
      const existingAgent = agentsMap.get(agentId)!;
      existingAgent.totalPayments += settlementPayments;
      existingAgent.totalRevenue += settlementRevenue;
      // Use the most recent settlement date
      if (settlement.updatedAt && (!existingAgent.lastSettlementDate ||
        new Date(settlement.updatedAt) > new Date(existingAgent.lastSettlementDate))) {
        existingAgent.lastSettlementDate = settlement.updatedAt;
      }
    } else {
      // Create new agent entry
      agentsMap.set(agentId, {
        _id: agentId,
        name: agent.name || 'غير محدد',
        phone: agent.phone || 'غير محدد',
        commissionRate: agent.commissionRate || 0,
        status: agent.status || 'active',
        canViewTowers: agent.canViewTowers || false,
        assignedAreas: agent.assignedAreas || [],
        // AccountantAgent specific fields
        totalPayments: settlementPayments,
        totalRevenue: settlementRevenue,
        totalSubscribers,
        pendingBalance: agent.currentBalance || 0,
        lastSettlementDate: settlement.updatedAt || settlement.createdAt,
      } as AccountantAgent);
    }
  });

  // Convert map to array
  const agents: AccountantAgent[] = Array.from(agentsMap.values());
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };



  const renderAgent = (item: AccountantAgent) => {
    // Build subtitle with better organization
    const subtitleLines: string[] = [];

    // Line 1: Phone and Total Subscribers
    subtitleLines.push(`📞 ${item.phone || 'غير محدد'} • 👥 ${item.totalSubscribers || 0} مشترك`);

    // Line 2: Payment info
    const paymentInfo: string[] = [];
    paymentInfo.push(`المدفوعات: ${item.totalPayments || 0}`);
    paymentInfo.push(`الإيرادات: ${formatCurrency(item.totalRevenue || 0, 'USD')}`);
    if (paymentInfo.length > 0) {
      subtitleLines.push(paymentInfo.join(' • '));
    }

    // Line 3: Settlement info
    if (item.lastSettlementDate) {
      subtitleLines.push(`آخر تسوية: ${formatDate(item.lastSettlementDate)}`);
    }

    return (
      <ListItemWithAction
        title={item.name || 'غير محدد'}
        subtitle={subtitleLines.join('\n')}
        icon="🤝"
        status={{
          label: `رصيد: ${formatCurrency(item.pendingBalance || 0, 'USD')}`,
          color: (item.pendingBalance || 0) > 0 ? colors.warning : colors.success,
        }}
        onPress={() => {
          // Navigate to agent details or payments, passing the agent object to avoid "NotFound" errors
          (navigation as any).navigate('AgentPayments', {
            agentId: item._id,
            agent: item
          });
        }}
      />
    );
  };

  if (isLoading && agents.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الوكلاء"
      subtitle="جميع الوكلاء مع تفاصيل المدفوعات"
      data={agents}
      renderItem={renderAgent}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      emptyIcon="🤝"
      emptyTitle="لا يوجد وكلاء"
      emptyMessage="لا يوجد وكلاء مسجلين حتى الآن"
    />
  );
};
