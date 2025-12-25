/**
 * Area List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getAreas, Area } from '../../api/areas';
import { colors } from '../../theme';

export const AreaListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
  });

  const areas: Area[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderArea = (item: Area) => (
    <ListItemWithAction
      title={item.name}
      subtitle={
        item.assignedAgent
          ? `وكيل: ${item.assignedAgent.name}${item.day ? ` • يوم: ${item.day}` : ''}`
          : item.day
          ? `يوم: ${item.day}`
          : 'لا يوجد وكيل مخصص'
      }
      icon="📍"
      status={
        item.assignedAgent
          ? {
              label: 'مخصص',
              color: colors.success,
            }
          : {
              label: 'غير مخصص',
              color: colors.textSecondary,
            }
      }
      onPress={() => {
        (navigation as any).navigate('EditArea', { id: item._id });
      }}
    />
  );

  if (isLoading && areas.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="المناطق"
      subtitle="إدارة جميع المناطق"
      addButtonTitle="+ إضافة منطقة"
      onAddPress={() => {
        (navigation as any).navigate('AddArea');
      }}
      data={areas}
      renderItem={renderArea}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📍"
      emptyTitle="لا توجد مناطق"
      emptyMessage="ابدأ بإضافة منطقة جديدة"
    />
  );
};

