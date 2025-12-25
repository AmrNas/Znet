/**
 * Subscriber List Screen - Based on Template Design
 * Unified with reusable components
 */
import React, { useState, useMemo, useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  FilterModal,
  FilterOption,
} from '../../components';
import { getSubscribers, Subscriber } from '../../api/subscribers';
import { searchSubscribers } from '../../api/search';
import { getAgents } from '../../api/admin';
import { getPlans } from '../../api/plans';
import { colors } from '../../theme';
import { useDebounce } from '../../utils/debounce';

export const SubscriberListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});
  
  // Debounce search text
  const debouncedSearchText = useDebounce(searchText, 500);

  // Fetch agents and plans for filter options
  const { data: agentsData } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getAgents(1),
  });

  const { data: plansData } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  // Ensure agents and plans are always arrays
  const agents = Array.isArray(agentsData?.data) ? agentsData.data : [];
  const plans = Array.isArray(plansData?.data) ? plansData.data : [];

  // Determine if we should use search or regular list
  const hasActiveFilters = useMemo(() => 
    debouncedSearchText.trim() || Object.keys(filters).length > 0,
    [debouncedSearchText, filters]
  );

  const { data, isLoading, refetch } = useQuery({
    queryKey: hasActiveFilters
      ? ['search-subscribers', debouncedSearchText, filters]
      : ['subscribers', page],
    queryFn: () => {
      if (hasActiveFilters) {
        const query: Record<string, any> = { ...filters };
        if (debouncedSearchText.trim()) {
          query.name__regex = debouncedSearchText.trim();
        }
        return searchSubscribers(query);
      }
      return getSubscribers(page);
    },
    enabled: !hasActiveFilters || (debouncedSearchText.trim().length > 0 || Object.keys(filters).length > 0),
  });

  const subscribers: Subscriber[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return colors.success;
      case 'unpaid':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'unpaid':
        return 'غير مدفوع';
      case 'overdue':
        return 'متأخر';
      default:
        return status;
    }
  };

  const renderSubscriber = (item: Subscriber) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`${item.phone} • ${item.plan.name}`}
      icon="👤"
      status={{
        label: getStatusText(item.status),
        color: getStatusColor(item.status),
      }}
      onPress={() => {
        (navigation as any).navigate('EditSubscriber', { id: item._id });
      }}
    />
  );

  if (isLoading && subscribers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  // Build filter options safely
  const filterOptions: FilterOption[] = [
    {
      key: 'status',
      label: 'حالة الدفع',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        { label: 'مدفوع', value: 'paid' },
        { label: 'غير مدفوع', value: 'unpaid' },
        { label: 'متأخر', value: 'overdue' },
      ],
    },
    {
      key: 'agent',
      label: 'الوكيل',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        ...(Array.isArray(agents) ? agents.map((agent) => ({
          label: agent.name,
          value: agent._id,
        })) : []),
      ],
    },
    {
      key: 'plan',
      label: 'الباقة',
      type: 'select',
      options: [
        { label: 'الكل', value: '' },
        ...(Array.isArray(plans) ? plans
          .filter((p) => p.isActive)
          .map((plan) => ({
            label: plan.name,
            value: plan._id,
          })) : []),
      ],
    },
  ];

  const handleApplyFilters = (appliedFilters: Record<string, any>) => {
    // Remove empty values
    const cleanedFilters: Record<string, any> = {};
    Object.keys(appliedFilters).forEach((key) => {
      if (appliedFilters[key] !== '' && appliedFilters[key] !== null && appliedFilters[key] !== undefined) {
        cleanedFilters[key] = appliedFilters[key];
      }
    });
    setFilters(cleanedFilters);
  };

  return (
    <>
      <ListPageTemplate
        title="المشتركين"
        subtitle="إدارة جميع المشتركين"
        addButtonTitle="+ إضافة"
        onAddPress={() => {
          (navigation as any).navigate('AddSubscriber');
        }}
        data={subscribers}
        renderItem={renderSubscriber}
        keyExtractor={(item) => item._id}
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="ابحث بالاسم أو رقم الهاتف..."
        showFilter
        onFilterPress={() => setShowFilter(true)}
        refreshing={refreshing}
        onRefresh={onRefresh}
        emptyIcon="👥"
        emptyTitle="لا يوجد مشتركين"
        emptyMessage="ابدأ بإضافة مشترك جديد"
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

