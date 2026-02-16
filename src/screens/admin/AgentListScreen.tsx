/**
 * Agent List Screen - Based on Template Design
 * Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
  ScreenContainer,
  TooManyRequestsView,
  ConfirmationModal,
} from '../../components';
import { Text } from '../../components/common/Text';
import { getAgents, deleteAgent, Agent } from '../../api/admin';
import { colors } from '../../theme';
import { spacing } from '../../theme/spacing';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { getErrorCode, getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const AgentListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['agents', page],
    queryFn: () => getAgents(page),
  });

  // Extract agents from paginated response (handles field selector variations)
  const agents: Agent[] = extractArrayData<Agent>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['poor-agents'] });
      setDeleteModalVisible(false);
      setAgentToDelete(null);
      Alert.alert('نجح', 'تم حذف الوكيل بنجاح');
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

  const handleDeletePress = (agent: Agent, event: any) => {
    event?.stopPropagation?.();
    setAgentToDelete(agent);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (agentToDelete) {
      deleteMutation.mutate(agentToDelete._id);
    }
  };

  const renderAgent = (item: Agent) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`الهاتف: ${item.phone} • العمولة: ${item.commissionRate}%`}
      icon="🤝"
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
        (navigation as any).navigate('EditAgent', { id: item._id });
      }}
    />
  );

  if (isLoading && agents.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  // Show error message if there's an error
  if (error) {
    // Show unified TooManyRequestsView for rate limit errors
    if (getErrorCode(error) === 'TOO_MANY_REQUESTS') {
      return (
        <ScreenContainer>
          <TooManyRequestsView onRetry={() => refetch()} />
        </ScreenContainer>
      );
    }
    
    // Show regular error for other errors
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Text variant="bold" style={styles.errorText}>
            خطأ في تحميل البيانات
          </Text>
          <Text variant="regular" style={styles.errorMessage}>
            {error instanceof Error ? error.message : 'حدث خطأ غير متوقع'}
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <>
      <ListPageTemplate
        title="الوكلاء"
        subtitle="إدارة جميع الوكلاء"
        onAddPress={() => {
          (navigation as any).navigate('AddAgent');
        }}
        data={agents}
        renderItem={renderAgent}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="🤝"
        emptyTitle="لا يوجد وكلاء"
        emptyMessage="ابدأ بإضافة وكيل جديد"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setAgentToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف الوكيل "${agentToDelete?.name}"؟ سيتم حذف جميع البيانات المرتبطة به (المدفوعات، التسويات). تحذير: إذا كان الوكيل مرتبطاً بمناطق، يجب إلغاء ربطه أولاً. لا يمكن التراجع عن هذه العملية.`}
        confirmText="حذف"
        cancelText="إلغاء"
        danger={true}
        loading={deleteMutation.isPending}
      />
    </>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.base,              // 16px
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    marginBottom: spacing.sm,           // 8px
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  deleteButton: {
    padding: spacing.xs,
  },
  deleteIcon: {
    fontSize: 18,
  },
});

