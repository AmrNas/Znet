/**
 * Edit Plan Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
  LoadingSpinner,
} from '../../components';
import { getPlan, updatePlan, Plan } from '../../api/plans';
import { spacing } from '../../theme';

export const EditPlanScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const planId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [priceUSD, setPriceUSD] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: planData, isLoading } = useQuery({
    queryKey: ['plan', planId],
    queryFn: () => getPlan(planId),
    enabled: !!planId,
  });

  const plan: Plan | undefined = planData?.data;

  useEffect(() => {
    if (plan) {
      setName(plan.name);
      setPriceUSD(plan.priceUSD.toString());
      setDescription(plan.description || '');
    }
  }, [plan]);

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; priceUSD?: number; description?: string }) =>
      updatePlan(planId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plan', planId] });
      Alert.alert('نجح', 'تم تحديث الباقة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث الباقة');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال اسم الباقة';
    }
    if (!priceUSD || parseFloat(priceUSD) <= 0) {
      newErrors.priceUSD = 'يرجى إدخال سعر صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    updateMutation.mutate({
      name: name.trim(),
      priceUSD: parseFloat(priceUSD),
      description: description.trim() || undefined,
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
        title="تعديل الباقة"
        subtitle="تعديل بيانات الباقة"
      />

      <View style={styles.form}>
        <Input
          label="اسم الباقة *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="مثال: Premium"
          error={errors.name}
        />

        <Input
          label="السعر بالدولار *"
          value={priceUSD}
          onChangeText={(text) => {
            setPriceUSD(text);
            if (errors.priceUSD) setErrors({ ...errors, priceUSD: '' });
          }}
          placeholder="50"
          keyboardType="decimal-pad"
          error={errors.priceUSD}
        />

        <Input
          label="الوصف"
          value={description}
          onChangeText={setDescription}
          placeholder="وصف الباقة (اختياري)"
          multiline
          numberOfLines={4}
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
  scrollContent: {
    padding: spacing.xl,
  },
  form: {
    width: '100%',
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});

