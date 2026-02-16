/**
 * Admin Settlement List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  Button,
} from '../../components';
import { getSettlements, markSettlement, receivePaymentFromAgent, Settlement } from '../../api/settlements';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const AdminSettlementListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  // Extract permissions
  const isAccountant = user?.role === 'accountant';
  const isAdmin = user?.role === 'admin';
  const canMakeReset = isAdmin || (isAccountant && (user as any).canMakeReset);

  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-settlements', page],
    queryFn: () => getSettlements(page),
  });

  // Extract settlements from paginated response (handles field selector variations)
  const settlements: Settlement[] = extractArrayData<Settlement>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const markMutation = useMutation({
    mutationFn: markSettlement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settlements'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم تحديد التسوية بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const receivePaymentMutation = useMutation({
    mutationFn: receivePaymentFromAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settlements'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم استلام المدفوعات من الوكيل بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleMarkSettlement = (settlementId: string) => {
    Alert.alert(
      'تأكيد المراجعة',
      'هل أنت متأكد من مراجعة هذه التسوية؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => markMutation.mutate(settlementId),
        },
      ]
    );
  };

  const handleReceivePayment = (agentId: string, agentName: string) => {
    Alert.alert(
      'تأكيد إتمام الدفع',
      `هل أنت متأكد من إتمام الدفع للوكيل ${agentName}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => receivePaymentMutation.mutate(agentId),
        },
      ]
    );
  };

  const getStatusColor = (item: Settlement) => {
    if (item.paymentReceived) {
      return colors.success;
    }
    return colors.warning;
  };

  const getStatusLabel = (item: Settlement) => {
    if (item.paymentReceived) {
      return 'مستلم';
    }
    return 'معلق';
  };



  const renderSettlement = (item: Settlement) => {
    const totalCollected = item.totalCollected || 0;
    const commissionAmount = item.commissionAmount || 0;
    const netToCompany = item.netToCompany || 0;

    return (
      <View style={styles.card}>
        {/* Header: Agent Name and Status */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.agent.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item) + '15' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item) }]}>
              {getStatusLabel(item)}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          {/* Date & Phone */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📅</Text>
            <Text style={styles.detailText}>
              {formatDate(item.createdAt)} • 📞 {item.agent.phone}
            </Text>
          </View>

          {/* Financials Breakdown */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>💰</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailText}>
                المجموع: {formatCurrency(totalCollected, 'USD')}
              </Text>
              {item.commissionAmount > 0 && (
                <Text style={[styles.detailText, { color: colors.warning }]}>
                  العمولة: {formatCurrency(commissionAmount, 'USD')}
                </Text>
              )}
              {item.netToCompany > 0 && (
                <Text style={[styles.detailText, { color: colors.success, fontFamily: typography.fontFamily.medium }]}>
                  الصافي: {formatCurrency(netToCompany, 'USD')}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionContainer}>
          {!item.paymentReceived && canMakeReset && (
            <Button
              title="إتمام الدفع"
              onPress={() => handleReceivePayment(item.agent._id, item.agent.name)}
              variant="success"
              loading={receivePaymentMutation.isPending}
              style={styles.actionButton}
            />
          )}
        </View>
      </View>
    );
  };

  if (isLoading && settlements.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="التسويات"
        subtitle="إدارة تسويات الوكلاء"
        data={settlements}
        renderItem={renderSettlement}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="📊"
        emptyTitle="لا توجد تسويات"
        emptyMessage="لا توجد تسويات مسجلة حتى الآن"
      />
    </>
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
    alignItems: 'flex-start', // Align start for multi-line details
    marginBottom: 4,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    width: 24,
    textAlign: 'center',
    marginTop: 2,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.regular,
    flex: 1,
    lineHeight: 20,
  },
  actionContainer: {
    marginTop: 12,
    gap: spacing.xs,
  },
  actionButton: {
    marginTop: spacing.xs,
  },
});

