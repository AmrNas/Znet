/**
 * Tower List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  ConfirmationModal,
  Text,
} from '../../components';
import { getTowers, deleteTower, Tower } from '../../api/towers';
import { colors, typography } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { Alert } from 'react-native';

export const TowerListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [towerToDelete, setTowerToDelete] = useState<Tower | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['towers', page],
    queryFn: () => getTowers(page),
  });

  // Extract towers from paginated response (handles field selector variations)
  const towers: Tower[] = extractArrayData<Tower>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTower(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      setDeleteModalVisible(false);
      setTowerToDelete(null);
      Alert.alert('نجح', 'تم حذف البرج بنجاح');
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

  const handleDeletePress = (tower: Tower, event: any) => {
    event?.stopPropagation?.();
    setTowerToDelete(tower);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (towerToDelete) {
      deleteMutation.mutate(towerToDelete._id);
    }
  };

  const renderTower = (item: Tower) => {
    const sectionsCount = item.sections?.length || 0;

    return (
      <View style={styles.card}>
        {/* Header: Name and Section Count */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.badge, { backgroundColor: sectionsCount > 0 ? colors.success + '15' : colors.textSecondary + '15' }]}>
            <Text style={[styles.badgeText, { color: sectionsCount > 0 ? colors.success : colors.textSecondary }]}>
              {sectionsCount > 0 ? `${sectionsCount} قسم` : 'لا يوجد أقسام'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={(e) => handleDeletePress(item, e)}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={{ fontSize: 18, color: colors.error }}>🗑️</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          <TouchableOpacity
            onPress={() => (navigation as any).navigate('EditTower', { id: item._id })}
            activeOpacity={0.7}
          >
            {/* Location / Area */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>📍</Text>
              <Text style={styles.detailText}>
                {item.area?.name || 'غير محدد'}
              </Text>
            </View>

            {/* Capacity */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>📶</Text>
              <Text style={styles.detailText}>
                {item.capacity ? `سعة: ${item.capacity}` : 'السعة غير محددة'}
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

  if (isLoading && towers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="الأبراج"
        subtitle="إدارة جميع الأبراج"
        onAddPress={() => {
          (navigation as any).navigate('AddTower');
        }}
        data={towers}
        renderItem={renderTower}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="🏗️"
        emptyTitle="لا توجد أبراج"
        emptyMessage="ابدأ بإضافة برج جديد"
      />
      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setTowerToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف البرج "${towerToDelete?.name}"؟ سيتم حذف جميع الأقسام والمشتركين المرتبطين به. لا يمكن التراجع عن هذه العملية.`}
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
    padding: 8,
  },
});

