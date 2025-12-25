/**
 * Edit Subscriber Screen
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Text,
} from 'react-native';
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
import { getSubscriber, updateSubscriber, Subscriber } from '../../api/subscribers';
import { getPlans } from '../../api/plans';
import { colors, spacing, typography } from '../../theme';

export const EditSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const subscriberId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch subscriber data
  const { data: subscriberData, isLoading: subscriberLoading } = useQuery({
    queryKey: ['subscriber', subscriberId],
    queryFn: () => getSubscriber(subscriberId),
    enabled: !!subscriberId,
  });

  // Fetch plans
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  // Ensure plans is always an array
  const plans = Array.isArray(plansData?.data) ? plansData.data : [];

  // Update form when subscriber data loads
  useEffect(() => {
    if (subscriberData?.data) {
      const subscriber = subscriberData.data;
      setName(subscriber.name);
      setPhone(subscriber.phone);
      setSelectedPlan(subscriber.plan._id);
    }
  }, [subscriberData]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      updateSubscriber(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['subscriber', subscriberId] });
      Alert.alert('نجح', 'تم تحديث المشترك بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث المشترك');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }
    if (!selectedPlan) {
      newErrors.plan = 'يرجى اختيار الباقة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !subscriberId) {
      return;
    }

    updateMutation.mutate({
      id: subscriberId,
      data: {
        name: name.trim(),
        phone: phone.trim(),
        plan: selectedPlan,
      },
    });
  };

  if (subscriberLoading || plansLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!subscriberData?.data) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>المشترك غير موجود</Text>
      </View>
    );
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
        title="تعديل المشترك"
        subtitle="تعديل بيانات المشترك"
      />

      <View style={styles.form}>
          <Input
            label="الاسم *"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            placeholder="أدخل اسم المشترك"
            error={errors.name}
          />

          <Input
            label="رقم الهاتف *"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (errors.phone) setErrors({ ...errors, phone: '' });
            }}
            placeholder="0981765555"
            keyboardType="phone-pad"
            error={errors.phone}
          />

          <SelectInput
            label="الباقة *"
            value={selectedPlan}
            options={Array.isArray(plans)
              ? plans
                  .filter((p) => p.isActive)
                  .map((plan) => ({
                    label: `${plan.name} - $${plan.priceUSD}`,
                    value: plan._id,
                  }))
              : []}
            placeholder="اختر الباقة"
            onSelect={(value) => {
              setSelectedPlan(value);
              if (errors.plan) setErrors({ ...errors, plan: '' });
            }}
            error={errors.plan}
          />

          <Button
            title="حفظ التغييرات"
            onPress={handleSubmit}
            variant="primary"
            loading={updateMutation.isPending}
            style={styles.submitButton}
          />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.xl,
  },
  form: {
    width: '100%',
  },
  submitButton: {
    marginTop: spacing.lg,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.xxxl,
  },
});

