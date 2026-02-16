/**
 * Free Subscriber List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getFreeSubscribers, deleteFreeSubscriber, FreeSubscriber } from '../../api/freesubscribers';
import { colors, spacing, typography } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { formatSubscriberSubtitle } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { Alert } from 'react-native';

export const FreeSubscriberListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [freeSubscriberToDelete, setFreeSubscriberToDelete] = useState<FreeSubscriber | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['free-subscribers', page],
    queryFn: () => getFreeSubscribers(page),
  });

  // Extract free subscribers from paginated response (handles field selector variations)
  const freeSubscribers: FreeSubscriber[] = extractArrayData<FreeSubscriber>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFreeSubscriber(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-subscribers'] });
      setDeleteModalVisible(false);
      setFreeSubscriberToDelete(null);
      Alert.alert('نجح', 'تم حذف المشترك المجاني بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1); // Reset to first page on refresh
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleDeletePress = (freeSubscriber: FreeSubscriber, event: any) => {
    event?.stopPropagation?.();
    setFreeSubscriberToDelete(freeSubscriber);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (freeSubscriberToDelete) {
      deleteMutation.mutate(freeSubscriberToDelete._id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'suspended':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'suspended':
        return 'موقوف';
      default:
        return status;
    }
  };

  const renderFreeSubscriber = (item: FreeSubscriber) => {
    return (
      <View style={styles.card}>
        {/* Header: Name and Status */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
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
            onPress={() => (navigation as any).navigate('EditFreeSubscriber', { id: item._id })}
            activeOpacity={0.7}
          >
            {/* Location */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>📍</Text>
              <Text style={styles.detailText}>
                {item.section
                  ? typeof item.section === 'object'
                    ? item.section.tower && typeof item.section.tower === 'object'
                      ? `${item.section.tower.name} - ${item.section.name}`
                      : `قسم: ${item.section.name}`
                    : 'غير محدد'
                  : 'غير محدد'}
              </Text>
            </View>

            {/* Note: Free subscribers don't have a plan */}

            {/* Phone */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>📱</Text>
              <Text style={styles.detailText}>{item.phone}</Text>
            </View>

            {/* IP (if exists) */}
            {item.ipAddress && (
              <View style={styles.detailRow}>
                <Text style={styles.icon}>🌐</Text>
                <Text style={styles.detailText}>{item.ipAddress}</Text>
              </View>
            )}

            <View style={{ marginTop: 8 }}>
              <Text style={styles.editHint}>اضغط للتعديل</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading && freeSubscribers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="المشتركين المجانيين"
        subtitle="قائمة المشتركين المجانيين"
        onAddPress={() => {
          (navigation as any).navigate('AddFreeSubscriber');
        }}
        data={freeSubscribers}
        renderItem={renderFreeSubscriber}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="🎁"
        emptyTitle="لا يوجد مشتركين مجانيين"
        emptyMessage="ابدأ بإضافة مشترك مجاني جديد"
      />
      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setFreeSubscriberToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف المشترك المجاني "${freeSubscriberToDelete?.name}"؟ لا يمكن التراجع عن هذه العملية.`}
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
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  statusText: {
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
    marginBottom: 4,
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
