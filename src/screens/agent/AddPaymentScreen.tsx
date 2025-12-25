/**
 * Add Payment Screen (Agent) - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
  SelectInput,
  LoadingSpinner,
} from '../../components';
import { createPayment } from '../../api/payments';
import { getAgentSubscribers, Subscriber } from '../../api/agent';
import { spacing, colors, typography } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { Text } from '../../components';

export const AddPaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const subscriberId = (route.params as any)?.subscriberId;

  const [selectedSubscriber, setSelectedSubscriber] = useState(subscriberId || '');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch agent's subscribers
  const { data: subscribersData, isLoading } = useQuery({
    queryKey: ['agent-subscribers'],
    queryFn: () => getAgentSubscribers(1),
  });

  const subscribers: Subscriber[] = subscribersData?.data || [];

  // If subscriberId is provided, get subscriber details
  const selectedSubscriberData = subscribers.find((s) => s._id === selectedSubscriber);

  const createMutation = useMutation({
    mutationFn: ({ subscriberId, data }: { subscriberId: string; data: any }) =>
      createPayment(subscriberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      Alert.alert('نجح', 'تم تسجيل الدفعة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تسجيل الدفعة');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedSubscriber) {
      newErrors.subscriber = 'يرجى اختيار المشترك';
    }
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'يرجى إدخال مبلغ صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    createMutation.mutate({
      subscriberId: selectedSubscriber,
      data: {
        amount: parseFloat(amount),
        paymentDate: new Date().toISOString(),
      },
    });
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: styles.scrollContent,
      }}
    >
      <PageHeader
        title="تسجيل دفعة"
        subtitle="تسجيل دفعة جديدة للمشترك"
      />

      <View style={styles.form}>
          <SelectInput
            label="المشترك *"
            value={selectedSubscriber}
            options={subscribers.map((sub) => ({
              label: `${sub.name} - ${sub.phone}`,
              value: sub._id,
            }))}
            placeholder="اختر المشترك"
            onSelect={(value) => {
              setSelectedSubscriber(value);
              if (errors.subscriber) setErrors({ ...errors, subscriber: '' });
            }}
            error={errors.subscriber}
            disabled={!!subscriberId}
          />

          {selectedSubscriberData && (
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>الباقة:</Text>
              <Text style={styles.infoValue}>
                {selectedSubscriberData.plan.name} - $
                {selectedSubscriberData.plan.priceUSD}
              </Text>
            </View>
          )}

          <Input
            label="المبلغ *"
            value={amount}
            onChangeText={(text) => {
              setAmount(text);
              if (errors.amount) setErrors({ ...errors, amount: '' });
            }}
            placeholder="0.00"
            keyboardType="decimal-pad"
            error={errors.amount}
            description="المبلغ بالعملة المحلية"
          />

          <Button
            title="تسجيل الدفعة"
            onPress={handleSubmit}
            variant="primary"
            loading={createMutation.isPending}
            style={styles.submitButton}
          />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.xl,
  },
  form: {
    width: '100%',
  },
  infoCard: {
    padding: spacing.lg,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: spacing.md,
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});

