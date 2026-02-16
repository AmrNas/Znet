/**
 * Payment List Screen (Admin) - Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet, View, Text, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  Button
} from '../../components';
import { getPayments, deletePayment, Payment } from '../../api/payments';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { colors, typography } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

export const PaymentListScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-payments', page],
    queryFn: () => getPayments(page),
    staleTime: 30000, // 30 seconds
    gcTime: 300000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['query-summary'] });
      Alert.alert('نجح', 'تم حذف الدفعة بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل حذف الدفعة');
    }
  });

  const handleDelete = (id: string) => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذه الدفعة؟ سيتم خصمها من رصيد الوكيل.',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: () => deleteMutation.mutate(id) }
      ]
    );
  };

  // Extract payments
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.success;
      case 'pending': return colors.warning;
      case 'cancelled': return colors.error;
      default: return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'مكتمل';
      case 'pending': return 'معلق';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const renderPayment = (item: Payment) => {
    // Check if deletable (pending/unsettled)
    const canDelete = item.status === 'pending';

    return (
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.subscriber.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📞</Text>
            <Text style={styles.detailText}>
              {item.subscriber.phone} • {formatDate(item.paymentDate)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.icon}>💰</Text>
            <Text style={styles.amountText}>
              ${formatCurrency(item.amountUSD !== undefined ? item.amountUSD : (item.amount || 0))}
            </Text>
          </View>
        </View>

        {/* Action: Delete */}
        {canDelete && (
          <View style={styles.actionContainer}>
            <Button
              title="حذف"
              variant="primary" // Using primary with error color style override
              onPress={() => handleDelete(item._id)}
              loading={deleteMutation.isPending}
              style={styles.deleteButton}
              size="small"
            />
          </View>
        )}
      </View>
    );
  };

  if (isLoading && payments.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المدفوعات"
      subtitle="جميع المدفوعات المسجلة"
      data={payments}
      renderItem={renderPayment}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      emptyIcon="💰"
      emptyTitle="لا توجد مدفوعات"
      emptyMessage="لم يتم تسجيل أي مدفوعات بعد"
    />
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.regular,
    flex: 1,
  },
  amountText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.medium,
  },
  actionContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  deleteButton: {
    backgroundColor: colors.error,
  }
});
