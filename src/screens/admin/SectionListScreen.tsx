/**
 * Section List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, View, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getSections, deleteSection } from '../../api/sections';
import { Section } from '../../api/towers';
import { colors, typography } from '../../theme';
import { spacing } from '../../theme/spacing';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const SectionListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<Section | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
  });

  const sections: Section[] = data?.data || [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      setDeleteModalVisible(false);
      setSectionToDelete(null);
      Alert.alert('نجح', 'تم حذف القسم بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDeletePress = (section: Section, event: any) => {
    event?.stopPropagation?.();
    setSectionToDelete(section);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (sectionToDelete) {
      deleteMutation.mutate(sectionToDelete._id);
    }
  };

  const renderSection = (item: Section) => {
    const towerName = typeof item.tower === 'object' ? item.tower.name : 'غير محدد';

    return (
      <View style={styles.card}>
        {/* Header: Name and Capacity Count */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.badge, { backgroundColor: item.capacity ? colors.success + '15' : colors.textSecondary + '15' }]}>
            <Text style={[styles.badgeText, { color: item.capacity ? colors.success : colors.textSecondary }]}>
              {item.capacity ? `${item.capacity} مشترك` : 'غير محدد'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={(e) => handleDeletePress(item, e)}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.deleteIcon, { color: colors.error }]}>🗑️</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('EditSection', { id: item._id })}
            activeOpacity={0.7}
          >
            {/* Tower */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>🏗️</Text>
              <Text style={styles.detailText}>
                برج: {towerName}
              </Text>
            </View>

            <View style={{ marginTop: 8 }}>
              <Text style={styles.editHint}>اضغط للتعديل</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading && sections.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="الأقسام"
        subtitle="إدارة جميع الأقسام"
        onAddPress={() => {
          (navigation as any).navigate('AddSection');
        }}
        data={sections}
        renderItem={renderSection}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        emptyIcon="📦"
        emptyTitle="لا توجد أقسام"
        emptyMessage="ابدأ بإضافة قسم جديد"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setSectionToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف القسم "${sectionToDelete?.name}"؟ سيتم حذف جميع المشتركين المرتبطين بهذا القسم. تحذير: هذه العملية لا يمكن التراجع عنها.`}
        confirmText="حذف"
        cancelText="إلغاء"
        danger={true}
        loading={deleteMutation.isPending}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.regular,
    flex: 1,
  },
  editHint: {
    fontSize: 12,
    color: colors.primary,
    fontFamily: typography.fontFamily.medium,
    textAlign: 'right',
  },
  deleteButton: {
    padding: spacing.xs,
  },
  deleteIcon: {
    fontSize: 18,
  },
});

