/**
 * Accountant Settlement List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { Alert, View, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  Button,
} from '../../components';
import { getSettlements, markSettlement, Settlement } from '../../api/settlements';
import { colors, spacing } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AccountantSettlementListScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-settlements'],
    queryFn: () => getSettlements(1),
  });

  const markMutation = useMutation({
    mutationFn: markSettlement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountant-settlements'] });
      Alert.alert('نجح', 'تم تصغير حساب الوكيل بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تصغير حساب الوكيل');
    },
  });

  const settlements: Settlement[] = data?.data || [];

  const handleMarkSettlement = (settlementId: string) => {
    Alert.alert(
      'تأكيد',
      'هل أنت متأكد من تصغير حساب الوكيل؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => markMutation.mutate(settlementId),
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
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
      case 'marked':
        return 'محدد';
      case 'pending':
        return 'معلق';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  };

  const renderSettlement = (item: Settlement) => (
    <View style={{ marginBottom: spacing.sm }}>
      <ListItemWithAction
        title={item.agent.name}
        subtitle={`${item.agent.phone} • ${formatDate(item.settlementDate)}`}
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
        onPress={() => {
          // Navigate to settlement details if needed
        }}
      />
      {item.status === 'pending' && (
        <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.sm }}>
          <Button
            title="تصغير الحساب"
            onPress={() => handleMarkSettlement(item._id)}
            variant="primary"
            loading={markMutation.isPending}
            style={{ marginTop: spacing.xs }}
          />
        </View>
      )}
    </View>
  );

  if (isLoading && settlements.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="التسويات"
      subtitle="إدارة تسويات الوكلاء"
      data={settlements}
      renderItem={renderSettlement}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📊"
      emptyTitle="لا توجد تسويات"
      emptyMessage="لا توجد تسويات مسجلة حتى الآن"
    />
  );
};

