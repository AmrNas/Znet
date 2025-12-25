/**
 * Add Plan Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
} from '../../components';
import { createPlan } from '../../api/plans';
import { spacing } from '../../theme';

export const AddPlanScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [priceUSD, setPriceUSD] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    mutationFn: createPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      Alert.alert('نجح', 'تم إضافة الباقة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل إضافة الباقة');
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

    createMutation.mutate({
      name: name.trim(),
      priceUSD: parseFloat(priceUSD),
      description: description.trim() || undefined,
    });
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: styles.scrollContent,
      }}
    >
      <PageHeader
        title="إضافة باقة جديدة"
        subtitle="أدخل بيانات الباقة الجديدة"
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
          title="إضافة الباقة"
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
  submitButton: {
    marginTop: spacing.lg,
  },
});

