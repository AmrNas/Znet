/**
 * Accountant List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getAccountants, Accountant } from '../../api/admin';
import { colors } from '../../theme';

export const AccountantListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['accountants'],
    queryFn: () => getAccountants(1),
  });

  const accountants: Accountant[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderAccountant = (item: Accountant) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`${item.phone}${item.email ? ` • ${item.email}` : ''}`}
      icon="📊"
      status={{
        label: 'محاسب',
        color: colors.secondary,
      }}
      onPress={() => {
        (navigation as any).navigate('EditAccountant', { id: item._id });
      }}
    />
  );

  if (isLoading && accountants.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المحاسبين"
      subtitle="إدارة جميع المحاسبين"
      addButtonTitle="+ إضافة"
      onAddPress={() => {
        (navigation as any).navigate('AddAccountant');
      }}
      data={accountants}
      renderItem={renderAccountant}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📊"
      emptyTitle="لا يوجد محاسبين"
      emptyMessage="ابدأ بإضافة محاسب جديد"
    />
  );
};

