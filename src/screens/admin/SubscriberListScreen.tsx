/**
 * Subscriber List Screen - Based on Template Design
 * Unified with reusable components
 */
import React, { useState, useMemo, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getSubscribers, getSubscribersByArea, deleteSubscriber, Subscriber } from '../../api/subscribers';
import { getAreas, Area } from '../../api/areas';
import { colors, spacing, typography } from '../../theme';
import { useDebounce } from '../../utils/debounce';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { formatSubscriberSubtitle } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { Alert } from 'react-native';

export const SubscriberListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [subscriberToDelete, setSubscriberToDelete] = useState<Subscriber | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['subscribers', page],
    queryFn: () => getSubscribers(page),
    enabled: true,
  });

  // Extract subscribers
  let subscribers: Subscriber[] = extractArrayData<Subscriber>(data);

  // Extract pagination metadata
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSubscriber(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['subscribers-by-area'] });
      queryClient.invalidateQueries({ queryKey: ['search-subscribers'] });
      setDeleteModalVisible(false);
      setSubscriberToDelete(null);
      Alert.alert('نجح', 'تم حذف المشترك بنجاح');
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

  const handleDeletePress = (subscriber: Subscriber, event: any) => {
    event?.stopPropagation?.();
    setSubscriberToDelete(subscriber);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (subscriberToDelete) {
      deleteMutation.mutate(subscriberToDelete._id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return colors.success;
      case 'unpaid':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'unpaid':
        return 'غير مدفوع';
      case 'overdue':
        return 'متأخر';
      default:
        return status;
    }
  };

  const renderSubscriber = (item: Subscriber) => {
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
            onPress={() => (navigation as any).navigate('EditSubscriber', { id: item._id })}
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

            {/* Plan */}
            <View style={styles.detailRow}>
              <Text style={styles.icon}>📦</Text>
              <Text style={styles.detailText}>
                {item.plan ? item.plan.name : 'لا توجد باقة'}
              </Text>
            </View>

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

  if (isLoading && subscribers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }



  return (
    <>
      <ListPageTemplate
        title="المشتركين"
        subtitle="إدارة جميع المشتركين"
        onAddPress={() => {
          (navigation as any).navigate('AddSubscriber');
        }}
        data={subscribers}
        renderItem={renderSubscriber}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="👥"
        emptyTitle="لا يوجد مشتركين"
        emptyMessage="ابدأ بإضافة مشترك جديد"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setSubscriberToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف المشترك "${subscriberToDelete?.name}"؟ سيتم حذف جميع البيانات المرتبطة به (الجدول الزمني). لا يمكن التراجع عن هذه العملية.`}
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

