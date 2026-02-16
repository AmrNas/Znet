/**
 * Add Subscriber Screen - Unified with reusable components
 */
import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  PaginatedSelectInput,
  CheckboxInput,
  LoadingSpinner,
} from '../../components';
import { createSubscriber } from '../../api/subscribers';
import { Agent, getAgents } from '../../api/admin';
import { Plan, getPlans } from '../../api/plans';
import { Area, getAreas } from '../../api/areas';
import { Section, getSections } from '../../api/sections';
import { spacing } from '../../theme';
import { extractArrayData } from '../../utils/apiResponse';
import { formatCurrency } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AddSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [isFirstMonthFree, setIsFirstMonthFree] = useState(false);
  const [paidMonths, setPaidMonths] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [router, setRouter] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data for dropdowns
  // Agents now handled by PaginatedSelectInput

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const { data: areasData, isLoading: areasLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
  });

  const { data: sectionsData, isLoading: sectionsLoading } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
  });

  // Extract plans, areas, and sections (handles field selector variations)
  // Ensure we always get arrays
  const plans: Plan[] = Array.isArray(plansData?.data)
    ? plansData.data
    : extractArrayData(plansData) || [];
  const areas: Area[] = Array.isArray(areasData?.data)
    ? areasData.data
    : extractArrayData(areasData) || [];
  const sections: Section[] = Array.isArray(sectionsData?.data)
    ? sectionsData.data
    : extractArrayData(sectionsData) || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createSubscriber,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      Alert.alert('نجح', 'تم إضافة المشترك بنجاح', [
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

  // Optimized onChange handlers using useCallback to prevent unnecessary re-renders
  const handleNameChange = useCallback((text: string) => {
    setName(text);
    if (errors.name) {
      setErrors(prev => ({ ...prev, name: '' }));
    }
  }, [errors.name]);

  const handlePhoneChange = useCallback((text: string) => {
    setPhone(text);
    if (errors.phone) {
      setErrors(prev => ({ ...prev, phone: '' }));
    }
  }, [errors.phone]);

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
    if (!selectedAgent) {
      newErrors.agent = 'يرجى اختيار الوكيل';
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
      agent: selectedAgent,
      section: selectedSection,
      freeMonthUsed: isFirstMonthFree,
      paidMonths: paidMonths ? parseInt(paidMonths) : undefined,
      ipAddress: ipAddress.trim() || undefined,
      router: router.trim() || undefined,
    });
  };

  if (plansLoading || areasLoading || sectionsLoading) {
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
        <Input
          label="الاسم *"
          value={name}
          onChangeText={handleNameChange}
          placeholder="أدخل اسم المشترك"
          error={errors.name}
        />

        <Input
          label="رقم الهاتف *"
          value={phone}
          onChangeText={handlePhoneChange}
          placeholder="0981765555"
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <SelectInput
          label="الباقة *"
          value={selectedPlan}
          options={plans
            .filter((p: Plan) => p?.isActive !== false)
            .map((plan: Plan) => ({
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

        <PaginatedSelectInput
          label="الوكيل *"
          value={selectedAgent}
          fetchFn={(page: number) => getAgents(page)}
          getLabel={(agent: Agent) => `${agent?.name || 'غير معروف'} - ${agent?.phone || ''}`}
          getValue={(agent: Agent) => agent?._id || ''}
          placeholder="اختر الوكيل"
          onSelect={(value: string) => {
            setSelectedAgent(value);
            if (errors.agent) setErrors({ ...errors, agent: '' });
          }}
          error={errors.agent}
        />

        <SelectInput
          label="القسم *"
          value={selectedSection}
          options={sections
            .map((section: Section) => ({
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

        <CheckboxInput
          label="الشهر الأول مجاني"
          value={isFirstMonthFree}
          onToggle={setIsFirstMonthFree}
          description="لا يتم إرسال تذكيرات للشهر الأول"
        />

        <Input
          label="الأشهر المدفوعة مسبقاً (اختياري)"
          value={paidMonths}
          onChangeText={setPaidMonths}
          placeholder="0"
          keyboardType="number-pad"
          description="عدد الأشهر المدفوعة مسبقاً"
        />

        <Input
          label="عنوان IP (اختياري)"
          value={ipAddress}
          onChangeText={setIpAddress}
          placeholder="192.168.1.100"
        />

        <Input
          label="الراوتر (اختياري)"
          value={router}
          onChangeText={setRouter}
          placeholder="راوتر 1"
        />

        <Button
          title="إضافة المشترك"
          onPress={handleSubmit}
          variant="primary"
          loading={createMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({});

