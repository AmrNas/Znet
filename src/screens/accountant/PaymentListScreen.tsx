/**
 * Accountant Payment List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
} from '../../components';
import { getPayments, Payment } from '../../api/payments';
import { colors } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AccountantPaymentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-payments'],
    queryFn: () => getPayments(1),
  });

  const payments: Payment[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'مكتمل';
      case 'pending':
        return 'معلق';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  };

  const renderPayment = (item: Payment) => (
    <ListItemWithAction
      title={item.subscriber.name}
      subtitle={`${item.subscriber.phone} • ${formatDate(item.paymentDate)}`}
      icon="💰"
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
      onPress={() => {
        // Navigate to payment details if needed
        // (navigation as any).navigate('PaymentDetails', { id: item._id });
      }}
    />
  );

  if (isLoading && payments.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المدفوعات"
      subtitle="جميع المدفوعات في النظام"
      data={payments}
      renderItem={renderPayment}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="💰"
      emptyTitle="لا توجد مدفوعات"
      emptyMessage="لا توجد مدفوعات مسجلة حتى الآن"
    />
  );
};

