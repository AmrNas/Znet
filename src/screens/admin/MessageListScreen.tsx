/**
 * Message List Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
  StatusBadge,
} from '../../components';
import { getMessages, Message } from '../../api/messages';
import { colors } from '../../theme';
import { formatDate, getRelativeTime } from '../../utils/formatters';

export const MessageListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['messages'],
    queryFn: () => getMessages(1),
  });

  const messages: Message[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getRecipientInfo = (message: Message): string => {
    const parts: string[] = [];
    if (message.recipients.agents && message.recipients.agents.length > 0) {
      parts.push(`${message.recipients.agents.length} وكيل`);
    }
    if (message.recipients.areas && message.recipients.areas.length > 0) {
      parts.push(`${message.recipients.areas.length} منطقة`);
    }
    if (message.recipients.subscribers && message.recipients.subscribers.length > 0) {
      parts.push(`${message.recipients.subscribers.length} مشترك`);
    }
    if (message.recipients.paymentStatus) {
      parts.push(`حالة: ${message.recipients.paymentStatus === 'paid' ? 'مدفوع' : message.recipients.paymentStatus === 'unpaid' ? 'غير مدفوع' : 'متأخر'}`);
    }
    return parts.length > 0 ? parts.join(' • ') : 'جميع المستخدمين';
  };

  const renderMessage = (item: Message) => (
    <ListItemWithAction
      title={item.message.length > 50 ? `${item.message.substring(0, 50)}...` : item.message}
      subtitle={`${getRecipientInfo(item)} • ${getRelativeTime(item.sentAt)}`}
      icon="💬"
      rightComponent={
        <StatusBadge
          label={`${item.recipientCount} مستلم`}
          color={colors.secondary}
        />
      }
      onPress={() => {
        // Navigate to message details if needed
      }}
    />
  );

  if (isLoading && messages.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="الرسائل"
      subtitle="جميع الرسائل المرسلة"
      addButtonTitle="+ إرسال رسالة"
      onAddPress={() => {
        (navigation as any).navigate('SendMessage');
      }}
      data={messages}
      renderItem={renderMessage}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      emptyIcon="💬"
      emptyTitle="لا توجد رسائل"
      emptyMessage="ابدأ بإرسال رسالة جديدة"
    />
  );
};

