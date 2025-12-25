/**
 * Agent List Screen - Based on Template Design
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
  StatusBadge,
} from '../../components';
import { getAgents, Agent } from '../../api/admin';
import { colors } from '../../theme';

export const AgentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['agents', page],
    queryFn: () => getAgents(page),
  });

  const agents: Agent[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderAgent = (item: Agent) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`${item.phone} • عمولة: ${item.commissionRate}%`}
      icon="🤝"
      status={{
        label: item.status === 'active' ? 'نشط' : 'غير نشط',
        color: item.status === 'active' ? colors.success : colors.textSecondary,
      }}
      onPress={() => {
        (navigation as any).navigate('EditAgent', { id: item._id });
      }}
    />
  );

  if (isLoading && agents.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الوكلاء"
      subtitle="إدارة جميع الوكلاء"
      addButtonTitle="+ إضافة"
      onAddPress={() => {
        (navigation as any).navigate('AddAgent');
      }}
      data={agents}
      renderItem={renderAgent}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="🤝"
      emptyTitle="لا يوجد وكلاء"
      emptyMessage="ابدأ بإضافة وكيل جديد"
    />
  );
};

const styles = StyleSheet.create({
  // Styles are now handled by unified components
});

