/**
 * Edit Free Subscriber Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  LoadingSpinner,
  SectionHeader,
  InfoCard,
} from '../../components';
import { getFreeSubscriber, updateFreeSubscriber, upgradeFreeSubscriber, FreeSubscriber } from '../../api/freesubscribers';
import { getPlans, Plan } from '../../api/plans';
import { extractArrayData, extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { formatCurrency } from '../../utils/formatters';
import { screenStyles } from '../../styles/screenStyles';
import { spacing } from '../../theme';

export const EditFreeSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const freeSubscriberId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalPhone, setOriginalPhone] = useState('');
  const [originalPlan, setOriginalPlan] = useState('');

  // Fetch free subscriber
  const { data: freeSubscriberData, isLoading } = useQuery({
    queryKey: ['free-subscriber', freeSubscriberId],
    queryFn: () => getFreeSubscriber(freeSubscriberId),
    enabled: !!freeSubscriberId,
  });

  const freeSubscriber: FreeSubscriber | undefined = extractObjectData<FreeSubscriber>(freeSubscriberData) || undefined;

  // Fetch plans
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const plans: Plan[] = Array.isArray(plansData?.data)
    ? plansData.data
    : extractArrayData(plansData) || [];

  useEffect(() => {
    if (freeSubscriber) {
      const freeSubscriberName = freeSubscriber.name || '';
      const freeSubscriberPhone = freeSubscriber.phone || '';
      const freeSubscriberPlanId = typeof freeSubscriber.plan === 'object' ? freeSubscriber.plan._id : freeSubscriber.plan || '';

      setName(freeSubscriberName);
      setPhone(freeSubscriberPhone);
      setSelectedPlan(freeSubscriberPlanId);

      // Store original values
      setOriginalName(freeSubscriberName);
      setOriginalPhone(freeSubscriberPhone);
      setOriginalPlan(freeSubscriberPlanId);
    }
  }, [freeSubscriber]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; phone?: string; plan?: string }) =>
      updateFreeSubscriber(freeSubscriberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['free-subscriber', freeSubscriberId] });
      Alert.alert('نجح', 'تم تحديث المشترك المجاني بنجاح');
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

  // Upgrade mutation
  const upgradeMutation = useMutation({
    mutationFn: () => upgradeFreeSubscriber(freeSubscriberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      Alert.alert('نجح', 'تم ترقية المشترك المجاني إلى مشترك عادي بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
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
    if (!validate()) {
      return;
    }

    // Build update data with only changed fields
    const updateData: any = {};

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }

    if (trimmedPhone !== originalPhone) {
      updateData.phone = trimmedPhone;
    }

    if (selectedPlan !== originalPlan) {
      updateData.plan = selectedPlan;
    }

    // Only submit if there are changes
    if (Object.keys(updateData).length === 0) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    updateMutation.mutate(updateData);
  };

  const handleUpgrade = () => {
    Alert.alert(
      'تأكيد الترقية',
      'هل أنت متأكد من ترقية هذا المشترك المجاني إلى مشترك عادي؟ سيتم حذف سجل المشترك المجاني.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'ترقية',
          style: 'default',
          onPress: () => upgradeMutation.mutate(),
        },
      ]
    );
  };

  if (isLoading || plansLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!freeSubscriber) {
    return <LoadingSpinner fullScreen />;
  }

  // Format section display
  const sectionDisplay = freeSubscriber.section
    ? typeof freeSubscriber.section === 'object'
      ? freeSubscriber.section.tower && typeof freeSubscriber.section.tower === 'object'
        ? `برج: ${freeSubscriber.section.tower.name} - قسم: ${freeSubscriber.section.name}`
        : `قسم: ${freeSubscriber.section.name}`
      : `قسم: ${freeSubscriber.section}`
    : 'غير محدد';

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
        <SectionHeader title="بيانات المشترك المجاني" />

        {/* Display Info Cards */}
        <InfoCard
          label="القسم"
          value={sectionDisplay}
          icon="📍"
          style={{ marginBottom: spacing.md }}
        />

        {freeSubscriber.ipAddress && (
          <InfoCard
            label="عنوان IP"
            value={freeSubscriber.ipAddress}
            icon="🌐"
            style={{ marginBottom: spacing.md }}
          />
        )}

        {freeSubscriber.router && (
          <InfoCard
            label="الراوتر"
            value={freeSubscriber.router}
            icon="📡"
            style={{ marginBottom: spacing.md }}
          />
        )}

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
          options={plans
            .filter((p) => p?.isActive !== false)
            .map((plan) => ({
              label: `${plan?.name || 'غير معروف'} - ${formatCurrency(plan?.priceUSD || 0, 'USD', true)} $`,
              value: plan?._id || '',
            }))
            .filter((opt) => opt.value)}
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
          style={screenStyles.submitButton}
        />

        <View style={screenStyles.section}>
          <SectionHeader title="ترقية المشترك" />

          <Button
            title="ترقية إلى مشترك عادي"
            onPress={handleUpgrade}
            variant="success"
            loading={upgradeMutation.isPending}
            style={screenStyles.submitButton}
          />
        </View>
      </View>
    </ScreenContainer>
  );
};
