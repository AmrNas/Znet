/**
 * Accountant List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getAccountants, deleteAccountant, Accountant } from '../../api/admin';
import { colors } from '../../theme';
import { spacing } from '../../theme/spacing';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const AccountantListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [accountantToDelete, setAccountantToDelete] = useState<Accountant | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['accountants'],
    queryFn: () => getAccountants(),
  });

  // Extract accountants from response (handles field selector variations)
  const accountants: Accountant[] = extractArrayData<Accountant>(data);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAccountant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      setDeleteModalVisible(false);
      setAccountantToDelete(null);
      Alert.alert('نجح', 'تم حذف المحاسب بنجاح');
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

  const handleDeletePress = (accountant: Accountant, event: any) => {
    event?.stopPropagation?.();
    setAccountantToDelete(accountant);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (accountantToDelete) {
      deleteMutation.mutate(accountantToDelete._id);
    }
  };

  const renderAccountant = (item: Accountant) => (
    <ListItemWithAction
      title={item.name}
      subtitle={item.phone}
      icon="📊"
      status={{
        label: item.status === 'active' ? 'نشط' : 'غير نشط',
        color: item.status === 'active' ? colors.success : colors.textSecondary,
      }}
      rightComponent={
        <TouchableOpacity
          onPress={(e) => handleDeletePress(item, e)}
          style={styles.deleteButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={[styles.deleteIcon, { color: colors.error }]}>🗑️</Text>
        </TouchableOpacity>
      }
      onPress={() => {
        (navigation as any).navigate('EditAccountant', { id: item._id });
      }}
    />
  );

  if (isLoading && accountants.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  // Show error message if API endpoint doesn't exist
  if (error) {
    return (
      <ListPageTemplate
        title="المحاسبين"
        subtitle="إدارة جميع المحاسبين"
        data={[]}
        renderItem={() => null}
        keyExtractor={() => ''}
        emptyIcon="⚠️"
        emptyTitle="خطأ في الاتصال"
        emptyMessage={
          error.response?.status === 404
            ? 'Endpoint غير موجود في السيرفر. يرجى إضافة GET /admin/accountants endpoint في الباك إند.'
            : `خطأ: ${getErrorMessage(error)}`
        }
      />
    );
  }

  return (
    <>
      <ListPageTemplate
        title="المحاسبين"
        subtitle="إدارة جميع المحاسبين"
        onAddPress={() => {
          (navigation as any).navigate('AddAccountant');
        }}
        data={accountants}
        renderItem={renderAccountant}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        emptyIcon="📊"
        emptyTitle="لا يوجد محاسبين"
        emptyMessage="ابدأ بإضافة محاسب جديد"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setAccountantToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف المحاسب "${accountantToDelete?.name}"؟ لا يمكن التراجع عن هذه العملية.`}
        confirmText="حذف"
        cancelText="إلغاء"
        danger={true}
        loading={deleteMutation.isPending}
      />
    </>
  );
};

const styles = StyleSheet.create({
  deleteButton: {
    padding: spacing.xs,
  },
  deleteIcon: {
    fontSize: 18,
  },
});

