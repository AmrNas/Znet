/**
 * Section List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getSections } from '../../api/sections';
import { Section } from '../../api/towers';
import { colors } from '../../theme';

export const SectionListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
  });

  const sections: Section[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderSection = (item: Section) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`${item.capacity ? `سعة: ${item.capacity}` : 'لا توجد سعة محددة'}`}
      icon="📦"
      status={{
        label: item.capacity ? `${item.capacity} مشترك` : 'غير محدد',
        color: item.capacity ? colors.success : colors.textSecondary,
      }}
      onPress={() => {
        (navigation as any).navigate('EditSection', { id: item._id });
      }}
    />
  );

  if (isLoading && sections.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الأقسام"
      subtitle="إدارة جميع الأقسام"
      data={sections}
      renderItem={renderSection}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="📦"
      emptyTitle="لا توجد أقسام"
      emptyMessage="ابدأ بإضافة قسم جديد من شاشة تعديل البرج"
    />
  );
};

