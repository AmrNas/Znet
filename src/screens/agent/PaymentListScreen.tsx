/**
 * Payment List Screen (Agent) - Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getAgentPayments, Payment } from '../../api/payments';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { colors } from '../../theme';

export const AgentPaymentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['agent-payments', page],
    queryFn: () => getAgentPayments(page),
  });

  const payments: Payment[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderPayment = (item: Payment) => (
    <ListItemWithAction
      title={`${item.subscriber.name} - ${item.subscriber.phone}`}
      subtitle={`${formatCurrency(item.amount, item.currency)} • ${formatDate(item.paymentDate)}`}
      icon="💰"
      status={{
        label: item.status === 'completed' ? 'مكتمل' : 'معلق',
        color: item.status === 'completed' ? colors.success : colors.warning,
      }}
    />
  );

  if (isLoading && payments.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المدفوعات"
      subtitle="جميع المدفوعات المسجلة"
      addButtonTitle="+ إضافة"
      onAddPress={() => {
        (navigation as any).navigate('AddPayment');
      }}
      data={payments}
      renderItem={renderPayment}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="💰"
      emptyTitle="لا توجد مدفوعات"
      emptyMessage="ابدأ بتسجيل دفعة جديدة"
    />
  );
};

const styles = StyleSheet.create({
  // Styles are now handled by unified components
});

