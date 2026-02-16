/**
 * Accountant Unpaid Subscribers Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getAccountantUnpaidSubscribers, getAccountantAreas } from '../../api/accountant';
import { Subscriber } from '../../api/subscribers';
import { colors } from '../../theme';
import { formatSubscriberSubtitle } from '../../utils/formatters';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';

export const AccountantUnpaidSubscribersScreen: React.FC = () => {
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountant-unpaid-subscribers', page],
    queryFn: () => getAccountantUnpaidSubscribers(page),
  });

  // Extract subscribers from paginated response
  const subscribers: Subscriber[] = extractArrayData<Subscriber>(data);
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

  const renderSubscriber = (item: Subscriber) => {
    return (
      <ListItemWithAction
        title={item.name}
        subtitle={formatSubscriberSubtitle(item)}
        icon="👤"
        status={{
          label: getStatusText(item.status || 'unpaid'),
          color: getStatusColor(item.status || 'unpaid'),
        }}
        onPress={() => {
          // Navigate to subscriber details if needed
          // (navigation as any).navigate('SubscriberDetails', { id: item._id });
        }}
      />
    );
  };



  if (isLoading && subscribers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="المشتركين غير المدفوعين"
        subtitle="جميع المشتركين غير المدفوعين في النظام"
        data={subscribers}
        renderItem={renderSubscriber}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="👤"
        emptyTitle="لا توجد مشتركين غير مدفوعين"
      />
    </>
  );
};
