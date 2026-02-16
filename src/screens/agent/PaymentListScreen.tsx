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
import { getAgentPayments } from '../../api/payments';
import { Payment } from '../../api/payments';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { colors } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

export const AgentPaymentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['agent-payments', page],
    queryFn: () => getAgentPayments(page),
    staleTime: 30000, // Cache for 30 seconds
    gcTime: 300000, // Keep in cache for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on focus for better performance
  });

  // Extract payments from paginated response
  const payments: Payment[] = extractArrayData<Payment>(data);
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

  const renderPayment = (item: Payment) => {
    // Build multiline subtitle with detailed amounts
    const amountLines: string[] = [];

    // Line 1: Main Amount and Date
    const mainLineParts: string[] = [];
    if (item.amountUSD !== undefined) {
      mainLineParts.push(`المبلغ: ${formatCurrency(item.amountUSD, 'USD', true)} $`);
    } else {
      mainLineParts.push(`المبلغ: ${formatCurrency(item.amount, item.currency, true)}`);
    }
    mainLineParts.push(`التاريخ: ${formatDate(item.paymentDate)}`);
    amountLines.push(mainLineParts.join(' • '));

    // Line 2: Exchange Rate and Amounts in SP
    const conversionParts: string[] = [];
    if (item.exchangeRate) {
      conversionParts.push(`الصرف: ${formatCurrency(item.exchangeRate, 'USD', true)}`);
    }
    if (item.amountLocal !== undefined) {
      conversionParts.push(`SP جديد: ${formatCurrency(item.amountLocal, 'USD', true)}`);
    }
    if (item.oldAmountLocal !== undefined) {
      conversionParts.push(`SP قديم: ${formatCurrency(item.oldAmountLocal, 'USD', true)}`);
    }

    if (conversionParts.length > 0) {
      amountLines.push(conversionParts.join(' • '));
    }

    const subtitle = amountLines.join('\n');

    return (
      <ListItemWithAction
        title={`${item.subscriber.name} - ${item.subscriber.phone}`}
        subtitle={subtitle}
        icon="💰"
        status={{
          label: item.status === 'completed' ? 'مكتمل' : 'معلق',
          color: item.status === 'completed' ? colors.success : colors.warning,
        }}
      />
    );
  };

  if (isLoading && payments.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المدفوعات"
      subtitle="جميع المدفوعات المسجلة"
      onAddPress={() => {
        (navigation as any).navigate('AddPayment');
      }}
      data={payments}
      renderItem={renderPayment}
      keyExtractor={(item) => item._id}
      refreshing={refreshing || (isFetching && page === 1)}
      onRefresh={onRefresh}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      emptyIcon="💰"
      emptyTitle="لا توجد مدفوعات"
      emptyMessage="ابدأ بتسجيل دفعة جديدة"
    />
  );
};

const styles = StyleSheet.create({
  // Styles are now handled by unified components
});

