/**
 * Tower List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getTowers, Tower } from '../../api/towers';
import { colors } from '../../theme';

export const TowerListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['towers'],
    queryFn: () => getTowers(1),
  });

  const towers: Tower[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderTower = (item: Tower) => (
    <ListItemWithAction
      title={item.name}
      subtitle={
        `${item.sections?.length || 0} قسم${item.capacity ? ` • سعة: ${item.capacity}` : ''}${item.area ? ` • ${item.area.name}` : ''}`
      }
      icon="🏗️"
      status={
        item.sections && item.sections.length > 0
          ? {
              label: `${item.sections.length} قسم`,
              color: colors.success,
            }
          : {
              label: 'لا يوجد أقسام',
              color: colors.textSecondary,
            }
      }
      onPress={() => {
        (navigation as any).navigate('EditTower', { id: item._id });
      }}
    />
  );

  if (isLoading && towers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الأبراج"
      subtitle="إدارة جميع الأبراج"
      addButtonTitle="+ إضافة برج"
      onAddPress={() => {
        (navigation as any).navigate('AddTower');
      }}
      data={towers}
      renderItem={renderTower}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="🏗️"
      emptyTitle="لا توجد أبراج"
      emptyMessage="ابدأ بإضافة برج جديد"
    />
  );
};

