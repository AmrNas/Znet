/**
 * Message List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Alert } from 'react-native';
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
import { getMessages, deleteMessage, Message } from '../../api/messages';
import { colors } from '../../theme';
import { spacing } from '../../theme/spacing';
import { formatDate, getRelativeTime } from '../../utils/formatters';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';

export const MessageListScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['messages', page],
    queryFn: () => getMessages(page),
  });

  // Extract messages from paginated response (handles field selector variations)
  const messages: Message[] = extractArrayData<Message>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMessage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setDeleteModalVisible(false);
      setMessageToDelete(null);
      Alert.alert('نجح', 'تم حذف الرسالة بنجاح');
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

  const handleDeletePress = (message: Message, event: any) => {
    event?.stopPropagation?.();
    setMessageToDelete(message);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (messageToDelete) {
      deleteMutation.mutate(messageToDelete._id);
    }
  };

  const getRecipientInfo = (message: Message): string => {
    const recipientCount = Array.isArray(message.recipients) ? message.recipients.length : 0;
    const sentCount = message.sentCount || 0;
    const failedCount = message.failedCount || 0;
    
    if (recipientCount > 0) {
      return `${recipientCount} مستلم • ${sentCount} مرسل${failedCount > 0 ? ` • ${failedCount} فشل` : ''}`;
    }
    return 'لا يوجد مستلمين';
  };

  const renderMessage = (item: Message) => {
    // Use completedAt if available, otherwise use createdAt
    const dateToShow = item.completedAt || item.createdAt;
    const recipientCount = Array.isArray(item.recipients) ? item.recipients.length : 0;
    
    return (
      <ListItemWithAction
        title={item.message.length > 50 ? `${item.message.substring(0, 50)}...` : item.message}
        subtitle={`${getRecipientInfo(item)} • الوقت: ${getRelativeTime(dateToShow)}`}
        icon="💬"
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
          // Navigate to message details if needed
        }}
      />
    );
  };

  if (isLoading && messages.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <ListPageTemplate
        title="الرسائل"
        subtitle="جميع الرسائل المرسلة"
        onAddPress={() => {
          (navigation as any).navigate('SendMessage');
        }}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        emptyIcon="💬"
        emptyTitle="لا توجد رسائل"
        emptyMessage="ابدأ بإرسال رسالة جديدة"
      />

      <ConfirmationModal
        visible={deleteModalVisible}
        onClose={() => {
          setDeleteModalVisible(false);
          setMessageToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف هذه الرسالة؟ لا يمكن التراجع عن هذه العملية.`}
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

