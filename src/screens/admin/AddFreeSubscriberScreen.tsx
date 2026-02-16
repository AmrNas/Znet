/**
 * Add Free Subscriber Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  LoadingSpinner,
  SectionHeader,
} from '../../components';
import { createFreeSubscriber } from '../../api/freesubscribers';
import { getPlans, Plan } from '../../api/plans';
import { getSections, Section } from '../../api/sections';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { formatCurrency } from '../../utils/formatters';
import { screenStyles } from '../../styles/screenStyles';

export const AddFreeSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [router, setRouter] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data for dropdowns
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const { data: sectionsData, isLoading: sectionsLoading } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
  });

  // Extract plans and sections (handles field selector variations)
  const plans = Array.isArray(plansData?.data)
    ? plansData.data
    : extractArrayData<Plan>(plansData) || [];
  const sections = Array.isArray(sectionsData?.data)
    ? sectionsData.data
    : extractArrayData<Section>(sectionsData) || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createFreeSubscriber,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['free-subscribers'] });
      Alert.alert('نجح', 'تم إضافة المشترك المجاني بنجاح', [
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

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }
    if (!selectedPlan) {
      newErrors.plan = 'يرجى اختيار الباقة';
    }
    if (!selectedSection) {
      newErrors.section = 'يرجى اختيار القسم';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      phone: phone.trim(),
      plan: selectedPlan,
      section: selectedSection,
      ipAddress: ipAddress.trim() || undefined,
      router: router.trim() || undefined,
    });
  };

  if (plansLoading || sectionsLoading) {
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
        <SectionHeader title="بيانات المشترك المجاني" />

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

        <SelectInput
          label="القسم *"
          value={selectedSection}
          options={sections
            .map((section) => ({
              label: (section?.tower && typeof section.tower === 'object' ? `برج: ${section.tower.name}, ` : '') + `قسم: ${section?.name || 'غير معروف'}`,
              value: section?._id || '',
            }))
            .filter((opt) => opt.value)}
          placeholder="اختر القسم"
          onSelect={(value) => {
            setSelectedSection(value);
            if (errors.section) setErrors({ ...errors, section: '' });
          }}
          error={errors.section}
        />

        <SectionHeader title="معلومات إضافية (اختياري)" />

        <Input
          label="عنوان IP"
          value={ipAddress}
          onChangeText={setIpAddress}
          placeholder="192.168.1.1"
          keyboardType="default"
        />

        <Input
          label="الراوتر"
          value={router}
          onChangeText={setRouter}
          placeholder="Router name"
          keyboardType="default"
        />

        <Button
          title="إضافة المشترك المجاني"
          onPress={handleSubmit}
          variant="primary"
          loading={createMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};
