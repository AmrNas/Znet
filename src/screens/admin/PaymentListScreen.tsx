/**
 * Payment List Screen (Admin) - Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  FilterModal,
  FilterOption,
} from '../../components';
import { getPayments, Payment } from '../../api/payments';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { colors } from '../../theme';

export const PaymentListScreen: React.FC = () => {
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['payments', page, filters],
    queryFn: () => getPayments(page, filters),
  });

  const payments: Payment[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filterOptions: FilterOption[] = [
    {
      key: 'status',
      label: 'الحالة',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        { label: 'معلق', value: 'pending' },
        { label: 'مكتمل', value: 'completed' },
        { label: 'ملغي', value: 'cancelled' },
      ],
    },
  ];

  const handleApplyFilters = (appliedFilters: Record<string, any>) => {
    const cleanedFilters: Record<string, any> = {};
    Object.keys(appliedFilters).forEach((key) => {
      if (appliedFilters[key] !== '' && appliedFilters[key] !== null) {
        cleanedFilters[key] = appliedFilters[key];
      }
    });
    setFilters(cleanedFilters);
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
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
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
      title={`${item.subscriber.name} - ${item.subscriber.phone}`}
      subtitle={`${formatCurrency(item.amount, item.currency)} • ${formatDate(item.paymentDate)}`}
      icon="💰"
      status={{
        label: getStatusText(item.status),
        color: getStatusColor(item.status),
      }}
    />
  );

  if (isLoading && payments.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="المدفوعات"
        subtitle="جميع المدفوعات المسجلة"
        data={payments}
        renderItem={renderPayment}
        keyExtractor={(item) => item._id}
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="ابحث في المدفوعات..."
        showFilter
        onFilterPress={() => setShowFilter(true)}
        refreshing={refreshing}
        onRefresh={onRefresh}
        emptyIcon="💰"
        emptyTitle="لا توجد مدفوعات"
        emptyMessage="لم يتم تسجيل أي مدفوعات بعد"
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
  // Styles are now handled by unified components
});

