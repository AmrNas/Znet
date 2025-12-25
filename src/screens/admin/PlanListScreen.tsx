/**
 * Plan List Screen - Unified with reusable components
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
import { getPlans, Plan } from '../../api/plans';
import { colors } from '../../theme';

export const PlanListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const plans: Plan[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderPlan = (item: Plan) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`$${item.priceUSD} - ${item.description || 'لا يوجد وصف'}`}
      icon="📦"
      status={{
        label: item.isActive ? 'نشط' : 'غير نشط',
        color: item.isActive ? colors.success : colors.textSecondary,
      }}
      onPress={() => {
        (navigation as any).navigate('EditPlan', { id: item._id });
      }}
    />
  );

  if (isLoading && plans.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الباقات"
      subtitle="إدارة جميع الباقات"
      addButtonTitle="+ إضافة"
      onAddPress={() => {
        (navigation as any).navigate('AddPlan');
      }}
      data={plans}
      renderItem={renderPlan}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📦"
      emptyTitle="لا توجد باقات"
      emptyMessage="ابدأ بإضافة باقة جديدة"
    />
  );
};

const styles = StyleSheet.create({
  // Styles are now handled by unified components
});

