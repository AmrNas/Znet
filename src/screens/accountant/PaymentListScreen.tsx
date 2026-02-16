/**
 * Accountant Payment List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  StatusBadge,
  FilterModal,
  FilterOption,
  Button,
} from '../../components';
import { spacing } from '../../theme';
import client from '../../api/client';
import { ApiResponse } from '../../api/auth';
import { Payment } from '../../api/payments';
import { getAccountantAreas } from '../../api/accountant';
import { colors, typography } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { extractArrayData } from '../../utils/apiResponse';

export const AccountantPaymentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});

  // Fetch areas for filter options (using accountant-specific API)
  const { data: areasData } = useQuery({
    queryKey: ['accountant-areas'],
    queryFn: () => getAccountantAreas(1),
  });

  const areas = extractArrayData(areasData);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-payments', filters],
    queryFn: async () => {
      const params = new URLSearchParams();

      // Add area filter if provided
      if (filters.area) {
        params.append('area', filters.area);
      }

      // Add other filters (settled, updatedPlan)
      if (filters.settled !== undefined) {
        params.append('settled', filters.settled ? '1' : '0');
      }
      if (filters.updatedPlan !== undefined) {
        params.append('updatedPlan', filters.updatedPlan ? '1' : '0');
      }

      const url = `/accountants/payments/filter${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await client.get<ApiResponse<Payment[]>>(url);
      return response.data;
    },
  });

  // Extract payments from paginated response (handles field selector variations)
  const payments: Payment[] = extractArrayData<Payment>(data);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status?: string) => {
    if (!status) {
      return colors.textSecondary;
    }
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

  const getStatusLabel = (status?: string) => {
    if (!status) {
      return 'غير محدد';
    }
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

  const renderPayment = (item: Payment) => {
    // Use paymentDate if available and not empty, otherwise fallback to createdAt
    const dateToShow = (item.paymentDate && item.paymentDate.trim() !== '')
      ? item.paymentDate
      : item.createdAt;

    // Determine status: use item.status if available, otherwise derive from settled
    const isSettled = item.settled === true;

    return (
      <View style={styles.card}>
        {/* Header: Name and Settlement Status */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.subscriber?.name || 'غير معروف'}</Text>
          <View style={[styles.badge, { backgroundColor: isSettled ? colors.success + '15' : colors.warning + '15' }]}>
            <Text style={[styles.badgeText, { color: isSettled ? colors.success : colors.warning }]}>
              {isSettled ? 'تمت التسوية' : 'معلق'}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          {/* Phone & Date */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📞</Text>
            <Text style={styles.detailText}>
              {item.subscriber?.phone || 'غير متوفر'} • {formatDate(dateToShow)}
            </Text>
          </View>

          {/* Financials - Only Dollar as requested */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>💰</Text>
            <Text style={styles.amountText}>
              ${formatCurrency(item.amountUSD !== undefined ? item.amountUSD : (item.amount || 0))}
            </Text>
          </View>

          {/* Additional Status Info */}
          {(item.updatedPlan !== undefined) && (
            <View style={styles.detailRow}>
              <Text style={styles.icon}>ℹ️</Text>
              <Text style={styles.detailText}>
                {item.updatedPlan ? 'تم تحديث الباقة' : 'لم يتم تحديث الباقة'}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const filterOptions: FilterOption[] = [
    {
      key: 'area',
      label: 'المنطقة',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        ...(Array.isArray(areas) ? areas.map((area: any) => ({
          label: area.name,
          value: area._id,
        })) : []),
      ],
    },
    {
      key: 'settled',
      label: 'حالة التسوية',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        { label: 'مستقر', value: '1' },
        { label: 'غير مستقر', value: '0' },
      ],
    },
    {
      key: 'updatedPlan',
      label: 'تم تحديث الباقة',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        { label: 'نعم', value: '1' },
        { label: 'لا', value: '0' },
      ],
    },
  ];

  const handleApplyFilters = (appliedFilters: Record<string, any>) => {
    const cleanedFilters: Record<string, any> = {};
    Object.keys(appliedFilters).forEach((key) => {
      if (appliedFilters[key] !== '' && appliedFilters[key] !== null) {
        // Convert settled and updatedPlan from string to boolean
        if (key === 'settled' || key === 'updatedPlan') {
          cleanedFilters[key] = appliedFilters[key] === '1';
        } else {
          cleanedFilters[key] = appliedFilters[key];
        }
      }
    });
    setFilters(cleanedFilters);
  };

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
      showFilterButton
      onFilterPress={() => setShowFilter(true)}
      emptyIcon="💰"
      emptyTitle="لا توجد مدفوعات"
      emptyMessage="لا توجد مدفوعات مسجلة حتى الآن"
    >

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.actionBox}
          onPress={() => (navigation as any).navigate('AreaList')}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>📍</Text>
          <Text style={styles.actionLabel}>المناطق</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBox}
          onPress={() => (navigation as any).navigate('Agents')}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>👥</Text>
          <Text style={styles.actionLabel}>الوكلاء</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBox}
          onPress={() => (navigation as any).navigate('UnpaidSubscribers')}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>⚠️</Text>
          <Text style={styles.actionLabel}>غير مدفوع</Text>
        </TouchableOpacity>
      </View>

      <FilterModal
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        onApply={handleApplyFilters}
        filters={filterOptions}
        initialValues={filters}
      />
    </ListPageTemplate>
  );
};

const styles = StyleSheet.create({
  badgeText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.base,
    backgroundColor: 'transparent',
  },
  actionBox: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },
  // Card Styles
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
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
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
    lineHeight: 20,
  },
  amountText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.medium,
    lineHeight: 20,
  },
});

