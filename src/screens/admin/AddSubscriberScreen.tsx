/**
 * Add Subscriber Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
  SelectInput,
  CheckboxInput,
  LoadingSpinner,
} from '../../components';
import { createSubscriber } from '../../api/subscribers';
import { getAgents } from '../../api/admin';
import { getPlans } from '../../api/plans';
import { getAreas } from '../../api/areas';
import { spacing } from '../../theme';

export const AddSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [isFirstMonthFree, setIsFirstMonthFree] = useState(false);
  const [paidMonths, setPaidMonths] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data for dropdowns
  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getAgents(1),
  });

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const { data: areasData, isLoading: areasLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
  });

  // Ensure agents, plans, and areas are always arrays
  const agents = Array.isArray(agentsData?.data) ? agentsData.data : [];
  const plans = Array.isArray(plansData?.data) ? plansData.data : [];
  const areas = Array.isArray(areasData?.data) ? areasData.data : [];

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
      Alert.alert(
        'خطأ',
        error.response?.data?.message || 'فشل إضافة المشترك'
      );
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
    if (!selectedAgent) {
      newErrors.agent = 'يرجى اختيار الوكيل';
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
      area: selectedArea || undefined,
      isFirstMonthFree,
      paidMonths: paidMonths ? parseInt(paidMonths) : undefined,
    });
  };

  if (agentsLoading || plansLoading || areasLoading) {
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
        title="إضافة مشترك جديد"
        subtitle="أدخل بيانات المشترك الجديد"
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

          <SelectInput
            label="الوكيل *"
            value={selectedAgent}
            options={Array.isArray(agents)
              ? agents
                  .filter((a) => a.status === 'active')
                  .map((agent) => ({
                    label: `${agent.name} - ${agent.phone}`,
                    value: agent._id,
                  }))
              : []}
            placeholder="اختر الوكيل"
            onSelect={(value) => {
              setSelectedAgent(value);
              if (errors.agent) setErrors({ ...errors, agent: '' });
            }}
            error={errors.agent}
          />

          <SelectInput
            label="المنطقة (اختياري)"
            value={selectedArea}
            options={Array.isArray(areas)
              ? areas.map((area) => ({
                  label: area.name,
                  value: area._id,
                }))
              : []}
            placeholder="اختر المنطقة"
            onSelect={setSelectedArea}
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

          <Button
            title="إضافة المشترك"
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
    paddingBottom: spacing.xxxl,
  },
  form: {
    width: '100%',
    gap: spacing.md,
  },
  submitButton: {
    marginTop: spacing.xl,
  },
});

