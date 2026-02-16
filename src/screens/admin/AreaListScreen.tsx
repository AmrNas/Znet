/**
 * Area List Screen - Unified with reusable components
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
import { getAreas, deleteArea, Area } from '../../api/areas';
import { colors, typography } from '../../theme';
import { spacing } from '../../theme/spacing';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const AreaListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [areaToDelete, setAreaToDelete] = useState<Area | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['areas', page],
    queryFn: () => getAreas(page),
  });

  // Extract areas from paginated response (handles field selector variations)
  const areas: Area[] = extractArrayData<Area>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteArea(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['areas'] });
      setDeleteModalVisible(false);
      setAreaToDelete(null);
      Alert.alert('نجح', 'تم حذف المنطقة بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleDeletePress = (area: Area, event: any) => {
    event?.stopPropagation?.();
    setAreaToDelete(area);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (areaToDelete) {
      deleteMutation.mutate(areaToDelete._id);
    }
  };

  const renderArea = (item: Area) => {
    const isAssigned = !!item.assignedAgent;

    return (
      <View style={styles.card}>
        {/* Header: Name and Status */}
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
            onPress={() => (navigation as any).navigate('AreaDetails', { id: item._id })}
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <View style={[styles.badge, { backgroundColor: isAssigned ? colors.success + '15' : colors.textSecondary + '15' }]}>
              <Text style={[styles.badgeText, { color: isAssigned ? colors.success : colors.textSecondary }]}>
                {isAssigned ? 'مخصص' : 'غير مخصص'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={(e) => handleDeletePress(item, e)}
              style={[styles.actionButton, styles.deleteButton]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.actionIcon, { color: colors.error }]}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Section */}
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('AreaDetails', { id: item._id })}
          activeOpacity={0.7}
          style={styles.detailsContainer}
        >
          {/* Agent / Days */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>👤</Text>
            <Text style={styles.detailText}>
              {item.assignedAgent
                ? `الوكيل: ${item.assignedAgent.name} ${item.day ? `(يوم ${item.day})` : ''}`
                : item.day ? `يوم: ${item.day}` : 'لم يتم تحديد يوم التحصيل'
              }
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.icon}>🗼</Text>
            <Text style={styles.detailText}>اضغط لعرض التفاصيل والأبراج</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading && areas.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="المناطق"
        subtitle="إدارة جميع المناطق"
        onAddPress={() => {
          (navigation as any).navigate('AddArea');
        }}
        data={areas}
        renderItem={renderArea}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="📍"
        emptyTitle="لا توجد مناطق"
        emptyMessage="ابدأ بإضافة منطقة جديدة"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setAreaToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف المنطقة "${areaToDelete?.name}"؟ سيتم حذف جميع البيانات المرتبطة بها (الأبراج، الأقسام، المشتركين). تحذير: هذه العملية لا يمكن التراجع عنها.`}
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
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  actionIcon: {
    fontSize: 18,
  },
  deleteButton: {
    // any additional styles for delete button
  },
});

