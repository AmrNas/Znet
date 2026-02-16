/**
 * Plan List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getPlans, deletePlan, deactivatePlan, activatePlan, Plan } from '../../api/plans';
import { colors, spacing } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { Alert } from 'react-native';

export const PlanListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deactivateModalVisible, setDeactivateModalVisible] = useState(false);
  const [activateModalVisible, setActivateModalVisible] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);
  const [planToDeactivate, setPlanToDeactivate] = useState<Plan | null>(null);
  const [planToActivate, setPlanToActivate] = useState<Plan | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const plans: Plan[] = data?.data || [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      setDeleteModalVisible(false);
      setPlanToDelete(null);
      Alert.alert('نجح', 'تم حذف الباقة بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => deactivatePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      setDeactivateModalVisible(false);
      setPlanToDeactivate(null);
      Alert.alert('نجح', 'تم تعطيل الباقة بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) => activatePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      setActivateModalVisible(false);
      setPlanToActivate(null);
      Alert.alert('نجح', 'تم تفعيل الباقة بنجاح');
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

  const handleDeletePress = (plan: Plan, event: any) => {
    event?.stopPropagation?.();
    setPlanToDelete(plan);
    setDeleteModalVisible(true);
  };

  const handleDeactivatePress = (plan: Plan, event: any) => {
    event?.stopPropagation?.();
    setPlanToDeactivate(plan);
    setDeactivateModalVisible(true);
  };

  const handleActivatePress = (plan: Plan, event: any) => {
    event?.stopPropagation?.();
    setPlanToActivate(plan);
    setActivateModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (planToDelete) {
      deleteMutation.mutate(planToDelete._id);
    }
  };

  const handleConfirmDeactivate = () => {
    if (planToDeactivate) {
      deactivateMutation.mutate(planToDeactivate._id);
    }
  };

  const handleConfirmActivate = () => {
    if (planToActivate) {
      activateMutation.mutate(planToActivate._id);
    }
  };

  const renderPlan = (item: Plan) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`السعر: ${formatCurrency(item.priceUSD, 'USD', true)} • الوصف: ${item.description || 'لا يوجد وصف'}`}
      icon="📦"
      status={{
        label: item.isActive ? 'نشط' : 'غير نشط',
        color: item.isActive ? colors.success : colors.textSecondary,
      }}
      rightComponent={
        <View style={styles.actionsContainer}>
          {item.isActive ? (
            <TouchableOpacity
              onPress={(e) => handleDeactivatePress(item, e)}
              style={styles.actionButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.actionIcon, { color: colors.warning }]}>⏸️</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={(e) => handleActivatePress(item, e)}
              style={styles.actionButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.actionIcon, { color: colors.success }]}>▶️</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={(e) => handleDeletePress(item, e)}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.actionIcon, { color: colors.error }]}>🗑️</Text>
          </TouchableOpacity>
        </View>
      }
      onPress={() => {
        (navigation as any).navigate('PlanDetails', { id: item._id });
      }}
    />
  );

  if (isLoading && plans.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="الباقات"
        subtitle="إدارة جميع الباقات"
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
      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setPlanToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف الباقة "${planToDelete?.name}"؟ سيتم حذف جميع المشتركين المرتبطين بهذه الباقة. لا يمكن التراجع عن هذه العملية.`}
        confirmText="حذف"
        cancelText="إلغاء"
        danger={true}
        loading={deleteMutation.isPending}
      />
      <ConfirmationModal
        visible={deactivateModalVisible}
        onClose={() => {
          setDeactivateModalVisible(false);
          setPlanToDeactivate(null);
        }}
        onConfirm={handleConfirmDeactivate}
        title="تأكيد التعطيل"
        message={`هل أنت متأكد من تعطيل الباقة "${planToDeactivate?.name}"؟ لن يتمكن المستخدمون من اختيار هذه الباقة عند إنشاء مشتركين جدد.`}
        confirmText="تعطيل"
        cancelText="إلغاء"
        loading={deactivateMutation.isPending}
      />
      <ConfirmationModal
        visible={activateModalVisible}
        onClose={() => {
          setActivateModalVisible(false);
          setPlanToActivate(null);
        }}
        onConfirm={handleConfirmActivate}
        title="تأكيد التفعيل"
        message={`هل أنت متأكد من تفعيل الباقة "${planToActivate?.name}"؟ سيتمكن المستخدمون من اختيار هذه الباقة عند إنشاء مشتركين جدد.`}
        confirmText="تفعيل"
        cancelText="إلغاء"
        loading={activateMutation.isPending}
      />
    </>
  );
};

const styles = StyleSheet.create({
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionButton: {
    padding: spacing.xs,
  },
  actionIcon: {
    fontSize: 18,
  },
});

