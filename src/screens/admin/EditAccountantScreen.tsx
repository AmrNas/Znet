/**
 * Edit Accountant Screen - Unified with reusable components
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
import { getAccountants, updateAccountant, Accountant } from '../../api/admin';
import { spacing } from '../../theme';

export const EditAccountantScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const accountantId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: accountantsData, isLoading } = useQuery({
    queryKey: ['accountants'],
    queryFn: () => getAccountants(1),
    enabled: !!accountantId,
  });

  const accountants: Accountant[] = accountantsData?.data || [];
  const accountant = accountants.find((a) => a._id === accountantId);

  useEffect(() => {
    if (accountant) {
      setName(accountant.name);
      setPhone(accountant.phone);
      setEmail(accountant.email || '');
    }
  }, [accountant]);

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; phone?: string; email?: string }) =>
      updateAccountant(accountantId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      Alert.alert('نجح', 'تم تحديث المحاسب بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث المحاسب');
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
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'يرجى إدخال بريد إلكتروني صحيح';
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
      phone: phone.trim(),
      email: email.trim() || undefined,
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
        title="تعديل المحاسب"
        subtitle="تعديل بيانات المحاسب"
      />

      <View style={styles.form}>
        <Input
          label="الاسم *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="أدخل اسم المحاسب"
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
          label="البريد الإلكتروني"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors({ ...errors, email: '' });
          }}
          placeholder="example@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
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

