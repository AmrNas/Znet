/**
 * Accountant Settlement List Screen - Unified with reusable components
 */
import React, { useState, useMemo } from 'react';
import { Alert, View, StyleSheet, Text } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  Button,
  FilterModal,
  FilterOption,
} from '../../components';
import { markAccountantSettlement, receiveAccountantPaymentFromAgent, Settlement } from '../../api/settlements';
import { getAccountantSettlements, getAccountantAreas } from '../../api/accountant';
import { Area } from '../../api/areas';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { colors, spacing } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { extractArrayData } from '../../utils/apiResponse';
import { useAuthStore } from '../../store/authStore';
import { Accountant } from '../../api/admin';

export const AccountantSettlementListScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});

  // Check if accountant has canMakeReset permission
  // Handle both direct property access and nested structure
  const accountantUser = user?.role === 'accountant' ? (user as any) : null;
  const canMakeReset = accountantUser && (
    accountantUser.canMakeReset === true ||
    (accountantUser as Accountant)?.canMakeReset === true
  );

  // Fetch areas for filter options
  const { data: areasData } = useQuery({
    queryKey: ['accountant-areas'],
    queryFn: () => getAccountantAreas(1),
  });

  const areas = extractArrayData(areasData);

  // Convert filter values to server-expected format
  const markedFilter = filters.marked as 'all' | 'marked' | 'notMarked' | undefined;
  const paymentReceivedFilter = filters.paymentReceived === 'received'
    ? 'received'
    : filters.paymentReceived === 'notReceived'
      ? 'notReceived'
      : undefined;

  // Use /accountants/agents which internally calls getAllSettlements and returns Settlement[]
  // Now passing filters to the server for better performance
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-settlements', markedFilter, paymentReceivedFilter],
    queryFn: () => {
      return getAccountantSettlements(1, markedFilter, paymentReceivedFilter);
    },
  });

  const markMutation = useMutation({
    mutationFn: markAccountantSettlement,
    onSuccess: () => {
      // Refetch data immediately to update UI
      refetch();
      queryClient.invalidateQueries({ queryKey: ['accountant-settlements'] });
      queryClient.invalidateQueries({ queryKey: ['accountant-agents'] });
      Alert.alert('نجح', 'تم تصفير حساب الوكيل بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const receivePaymentMutation = useMutation({
    mutationFn: receiveAccountantPaymentFromAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountant-settlements'] });
      queryClient.invalidateQueries({ queryKey: ['accountant-agents'] });
      Alert.alert('نجح', 'تم استلام المدفوعات من الوكيل بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  // Extract settlements from paginated response (handles field selector variations)
  // Note: /accountants/agents returns Settlement[] structure, not AccountantAgent[]
  const allSettlements: Settlement[] = extractArrayData<Settlement>(data);

  // Filter settlements on client side (only for area - marked/paymentReceived are server-side)
  const settlements = useMemo(() => {
    let filtered = [...allSettlements];

    // Filter by area (if agent has area assigned) - still client-side as server doesn't support it
    if (filters.area) {
      filtered = filtered.filter((item) => {
        // Check if agent has area that matches filter
        const agentAreas = (item.agent as any)?.assignedAreas || [];
        return agentAreas.some((a: any) => a?._id === filters.area || a === filters.area);
      });
    }

    // Note: marked and paymentReceived filters are now handled server-side

    return filtered;
  }, [allSettlements, filters.area]);

  const handleMarkSettlement = (agentId: string) => {
    Alert.alert(
      'تأكيد',
      'هل أنت متأكد من تصفير حساب الوكيل؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => markMutation.mutate(agentId),
        },
      ]
    );
  };

  const handleReceivePayment = (agentId: string, agentName: string) => {
    Alert.alert(
      'تأكيد استلام المدفوعات',
      `هل أنت متأكد من استلام المدفوعات من الوكيل ${agentName}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: () => receivePaymentMutation.mutate(agentId),
        },
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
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

  const handleApplyFilters = (appliedFilters: Record<string, any>) => {
    const cleanedFilters: Record<string, any> = {};
    Object.keys(appliedFilters).forEach((key) => {
      if (appliedFilters[key] !== '' && appliedFilters[key] !== null && appliedFilters[key] !== 'all') {
        cleanedFilters[key] = appliedFilters[key];
      }
    });
    setFilters(cleanedFilters);
  };

  const filterOptions: FilterOption[] = [
    {
      key: 'area',
      label: 'المنطقة',
      type: 'paginatedSelect',
      fetchFn: (page: number) => getAccountantAreas(page),
      getLabel: (area: Area) => area.name,
      getValue: (area: Area) => area._id,
    },
    {
      key: 'paymentReceived',
      label: 'حالة الاستلام',
      type: 'select',
      options: [
        { label: 'الكل', value: 'all' },
        { label: 'مستلم', value: 'received' },
        { label: 'غير مستلم', value: 'notReceived' },
      ],
    },
  ];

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

        {/* Subheader: Phone and Date */}
        <View style={styles.subHeader}>
          <Text style={styles.subHeaderText}>📅 {formatDate(item.createdAt)}</Text>
          <Text style={styles.subHeaderText}>📞 {item.agent.phone}</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Financials Grid */}
        <View style={styles.financialContainer}>
          {/* Total Collected */}
          <View style={styles.financialItem}>
            <Text style={styles.financialLabel}>المجموع</Text>
            <Text style={styles.financialValue}>{formatCurrency(totalCollected, 'USD', true).replace('USD', '$')}</Text>
          </View>

          <View style={styles.verticalDivider} />

          {/* Commission */}
          <View style={styles.financialItem}>
            <Text style={[styles.financialLabel, { color: colors.warning }]}>العمولة</Text>
            <Text style={[styles.financialValue, { color: colors.warning }]}>{formatCurrency(commissionAmount, 'USD', true).replace('USD', '$')}</Text>
          </View>

          <View style={styles.verticalDivider} />

          {/* Net */}
          <View style={styles.financialItem}>
            <Text style={[styles.financialLabel, { color: colors.success }]}>الصافي</Text>
            <Text style={[styles.financialValue, { color: colors.success }]}>{formatCurrency(netToCompany, 'USD', true).replace('USD', '$')}</Text>
          </View>
        </View>

        {/* Action Button */}
        {!item.paymentReceived && canMakeReset && (
          <View style={styles.actionContainer}>
            <Button
              title="إتمام الدفع"
              onPress={() => handleReceivePayment(item.agent._id, item.agent.name)}
              variant="success"
              loading={receivePaymentMutation.isPending}
              style={styles.actionButton}
            />
          </View>
        )}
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
        onRefresh={onRefresh}
        showFilterButton
        onFilterPress={() => setShowFilter(true)}
        emptyIcon="📊"
        emptyTitle="لا توجد تسويات"
        emptyMessage={Object.keys(filters).length > 0 ? "لا توجد نتائج للفلتر" : "لا توجد تسويات مسجلة حتى الآن"}
      />

      <FilterModal
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        onApply={handleApplyFilters}
        filters={filterOptions}
        initialValues={filters}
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
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Tajawal-Bold',
    color: colors.text,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Tajawal-Medium',
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  subHeaderText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'Tajawal-Regular',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  financialContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    borderRadius: 8,
    padding: 12,
  },
  financialItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  financialLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontFamily: 'Tajawal-Regular',
    marginBottom: 4,
  },
  financialValue: {
    fontSize: 14,
    color: colors.text,
    fontFamily: 'Tajawal-Bold',
  },
  verticalDivider: {
    width: 1,
    height: '80%',
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  actionContainer: {
    marginTop: 16,
  },
  actionButton: {
    width: '100%',
  },
});

