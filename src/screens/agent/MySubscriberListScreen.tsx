/**
 * My Subscriber List Screen (Agent)
 * Unified with reusable components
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
import { getAgentSubscribers, Subscriber } from '../../api/agent';
import { colors } from '../../theme';

export const MySubscriberListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['agent-subscribers', page],
    queryFn: () => getAgentSubscribers(page),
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

  return (
    <ListPageTemplate
      title="مشتركي"
      subtitle="قائمة المشتركين المسؤولين عنهم"
      data={subscribers}
      renderItem={renderSubscriber}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="👥"
      emptyTitle="لا يوجد مشتركين"
      emptyMessage="لا يوجد مشتركين مسؤولين عنهم حالياً"
    />
  );
};

const styles = StyleSheet.create({
  // Styles are now handled by unified components
});

