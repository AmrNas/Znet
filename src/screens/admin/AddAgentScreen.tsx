/**
 * Add Agent Screen - Unified with reusable components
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
import { createAgent } from '../../api/admin';
import { spacing, colors } from '../../theme';

export const AddAgentScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [commissionRate, setCommissionRate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    mutationFn: createAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم إضافة الوكيل بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل إضافة الوكيل');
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
    if (!password.trim() || password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    const rate = parseFloat(commissionRate);
    if (!commissionRate || isNaN(rate) || rate < 0 || rate > 100) {
      newErrors.commissionRate = 'نسبة العمولة يجب أن تكون بين 0 و 100';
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
      password: password.trim(),
      commissionRate: parseFloat(commissionRate),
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
        title="إضافة وكيل جديد"
        subtitle="أدخل بيانات الوكيل الجديد"
      />

      <View style={styles.form}>
          <Input
            label="الاسم *"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            placeholder="أدخل اسم الوكيل"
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

          <Input
            label="كلمة المرور *"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            placeholder="أدخل كلمة المرور"
            secureTextEntry
            error={errors.password}
            description="يجب أن تكون 6 أحرف على الأقل"
          />

          <Input
            label="نسبة العمولة (%) *"
            value={commissionRate}
            onChangeText={(text) => {
              setCommissionRate(text);
              if (errors.commissionRate) setErrors({ ...errors, commissionRate: '' });
            }}
            placeholder="10"
            keyboardType="decimal-pad"
            error={errors.commissionRate}
            description="نسبة العمولة من 0 إلى 100"
          />

          <Button
            title="إضافة الوكيل"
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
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

