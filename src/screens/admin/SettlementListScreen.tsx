/**
 * Admin Settlement List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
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

export const AdminSettlementListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSettlements, setSelectedSettlements] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<string>('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-settlements', filterStatus],
    queryFn: () => getSettlements(1, filterStatus ? { status: filterStatus } : undefined),
  });

  const settlements: Settlement[] = data?.data || [];

  const markMutation = useMutation({
    mutationFn: markSettlement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settlements'] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم تصغير حساب الوكيل بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تصغير حساب الوكيل');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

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
    <View style={styles.settlementItem}>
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
        <View style={styles.actionContainer}>
          <Button
            title="تصغير الحساب"
            onPress={() => handleMarkSettlement(item._id)}
            variant="primary"
            loading={markMutation.isPending}
            style={styles.markButton}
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

const styles = StyleSheet.create({
  settlementItem: {
    marginBottom: spacing.sm,
  },
  actionContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  markButton: {
    marginTop: spacing.xs,
  },
});

