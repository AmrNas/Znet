/**
 * Add Payment Screen (Agent) - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  LoadingSpinner,
} from '../../components';
import { createPayment } from '../../api/payments';
import { getAgentSubscribers, getAgentPlans } from '../../api/agent';
import { Subscriber } from '../../api/subscribers';
import { Plan } from '../../api/plans';
import { spacing, colors, typography } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { formatCurrency } from '../../utils/formatters';
import { extractArrayData } from '../../utils/apiResponse';
import { Text } from '../../components';
import { screenStyles } from '../../styles/screenStyles';

export const AddPaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const subscriberId = (route.params as any)?.subscriberId;

  const [selectedSubscriber, setSelectedSubscriber] = useState(subscriberId || '');
  const [paidMonths, setPaidMonths] = useState('1');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch agent's subscribers
  const { data: subscribersData, isLoading: subscribersLoading } = useQuery({
    queryKey: ['agent-subscribers'],
    queryFn: () => getAgentSubscribers(1),
  });

  // Fetch plans for plan extension option
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['agent-plans'],
    queryFn: () => getAgentPlans(),
  });

  // Extract subscribers from paginated response
  // Response from /agents/subscribers: { success: true, data: { docs: [...], total, page, pages } }
  // After fieldSelector: might be { success: true, data: { data: [...], total, page, pages } }
  const subscribers: Subscriber[] = extractArrayData<Subscriber>(subscribersData) || [];

  // Prepare options for SelectInput
  const subscriberOptions = subscribers
    .filter((sub) => sub && sub._id)
    .map((sub) => ({
      label: `${sub.name || 'غير معروف'} - ${sub.phone || ''}`,
      value: sub._id,
    }));

  // Extract plans from response
  const plans: Plan[] = plansData?.data || [];

  // Prepare plan options (include "لا تغيير" option)
  const planOptions = [
    { label: 'لا تغيير الباقة', value: '' },
    ...plans
      .filter((plan) => plan.isActive)
      .map((plan) => ({
        label: `${plan.name} - ${formatCurrency(plan.priceUSD, 'USD', true)} $`,
        value: plan._id,
      })),
  ];

  console.log('🔵 AddPayment - subscriberOptions:', subscriberOptions.length, subscriberOptions);

  // If subscriberId is provided, get subscriber details
  const selectedSubscriberData = subscribers.find((s) => s._id === selectedSubscriber);

  // Get selected plan details
  const selectedPlanData = plans.find((p) => p._id === selectedPlan);

  const createMutation = useMutation({
    mutationFn: ({ subscriberId, data }: { subscriberId: string; data: any }) =>
      createPayment(subscriberId, data),
    onSuccess: () => {
      // Invalidate all related queries to refresh data immediately
      queryClient.invalidateQueries({ queryKey: ['agent-subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['agent-subscribers-all'] });
      queryClient.invalidateQueries({ queryKey: ['agent-not-paid-subscribers-all'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['agent-payments'] });
      Alert.alert('نجح', 'تم تسجيل الدفعة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        setErrors(validationErrors);
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      } else {
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      }
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedSubscriber) {
      newErrors.subscriber = 'يرجى اختيار المشترك';
    }
    const months = parseInt(paidMonths);
    if (!paidMonths || isNaN(months) || months < 1 || months > 24) {
      newErrors.paidMonths = 'يرجى إدخال عدد أشهر صحيح (1-24)';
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
        paidMonths: parseInt(paidMonths),
        planId: selectedPlan || undefined,
      },
    });
  };

  const isLoading = subscribersLoading || plansLoading;

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
        <SelectInput
          label="المشترك *"
          value={selectedSubscriber}
          options={subscriberOptions}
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
            <Text style={styles.infoLabel}>الباقة الحالية:</Text>
            <Text style={styles.infoValue}>
              {selectedSubscriberData.plan.name} - {formatCurrency(selectedSubscriberData.plan.priceUSD, 'USD', true)} $
            </Text>
            {paidMonths && !isNaN(parseInt(paidMonths)) && (
              <Text style={styles.calculationText}>
                المجموع: ${(selectedSubscriberData.plan.priceUSD * parseInt(paidMonths)).toLocaleString()}
              </Text>
            )}
          </View>
        )}

        <SelectInput
          label="تمديد/تغيير الباقة (اختياري)"
          value={selectedPlan}
          options={planOptions}
          placeholder="اختر باقة جديدة أو اتركه بدون تغيير"
          onSelect={(value) => {
            setSelectedPlan(value);
            if (errors.plan) setErrors({ ...errors, plan: '' });
          }}
          error={errors.plan}
          description="يمكنك اختيار باقة جديدة للمشترك أو ترك الباقة الحالية"
        />

        {selectedPlan && selectedPlanData && (
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>الباقة الجديدة:</Text>
            <Text style={styles.infoValue}>
              {selectedPlanData.name} - {formatCurrency(selectedPlanData.priceUSD, 'USD', true)} $
            </Text>
            {paidMonths && !isNaN(parseInt(paidMonths)) && (
              <Text style={styles.calculationText}>
                المجموع: ${(selectedPlanData.priceUSD * parseInt(paidMonths)).toLocaleString()}
              </Text>
            )}
          </View>
        )}

        <Input
          label="عدد الأشهر المدفوعة *"
          value={paidMonths}
          onChangeText={(text) => {
            setPaidMonths(text);
            if (errors.paidMonths) setErrors({ ...errors, paidMonths: '' });
          }}
          placeholder="1"
          keyboardType="number-pad"
          error={errors.paidMonths}
          description="عدد الأشهر المدفوعة (1-24)"
        />

        <Button
          title="تسجيل الدفعة"
          onPress={handleSubmit}
          variant="primary"
          loading={createMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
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
  calculationText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
    marginTop: spacing.xs,
  },
});

