/**
 * Add Tower Screen - Unified with reusable components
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
import { createTower } from '../../api/towers';
import { spacing } from '../../theme';

export const AddTowerScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    mutationFn: createTower,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      Alert.alert('نجح', 'تم إضافة البرج بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل إضافة البرج');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال اسم البرج';
    }
    if (capacity && parseInt(capacity) <= 0) {
      newErrors.capacity = 'السعة يجب أن تكون أكبر من 0';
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
      capacity: capacity ? parseInt(capacity) : undefined,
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
        title="إضافة برج جديد"
        subtitle="أدخل بيانات البرج الجديد"
      />

      <View style={styles.form}>
        <Input
          label="اسم البرج *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="مثال: البرج الشمالي"
          error={errors.name}
        />

        <Input
          label="السعة"
          value={capacity}
          onChangeText={(text) => {
            setCapacity(text);
            if (errors.capacity) setErrors({ ...errors, capacity: '' });
          }}
          placeholder="100 (اختياري)"
          keyboardType="number-pad"
          error={errors.capacity}
          description="عدد المشتركين المتوقعين"
        />

        <Button
          title="إضافة البرج"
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

