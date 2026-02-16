/**
 * Edit Accountant Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  InfoCard,
  Input,
  Button,
  Switch,
  SectionHeader,
} from '../../components';
import { Text } from '../../components/common/Text';
import {
  getUserById,
  updateUser,
  updateUserStatus,
  toggleAccountantMakeReset,
  toggleAccountantHandleExchangeRate,
  Accountant,
} from '../../api/admin';
import { spacing, colors } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const EditAccountantScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const accountantId = (route.params as any)?.id;

  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password change
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Store original values to compare changes
  const [originalPhone, setOriginalPhone] = useState('');
  
  // Track permission states
  const [canMakeReset, setCanMakeReset] = useState(false);
  const [canHandleExchangeRate, setCanHandleExchangeRate] = useState(false);

  // Fetch accountant data using getUserById
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user', accountantId],
    queryFn: () => getUserById(accountantId),
    enabled: !!accountantId,
  });

  const accountant = userData?.data as Accountant | undefined;

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { phone: string } }) =>
      updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      queryClient.invalidateQueries({ queryKey: ['user', accountantId] });
      Alert.alert('نجح', 'تم تحديث المحاسب بنجاح');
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

  const toggleStatusMutation = useMutation({
    mutationFn: () => updateUserStatus(accountantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      queryClient.invalidateQueries({ queryKey: ['user', accountantId] });
      Alert.alert('نجح', 'تم تحديث حالة المحاسب بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const toggleMakeResetMutation = useMutation({
    mutationFn: () => toggleAccountantMakeReset(accountantId),
    onSuccess: (response) => {
      const updatedAccountant = response.data as Accountant;
      setCanMakeReset(updatedAccountant.canMakeReset ?? false);
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      queryClient.invalidateQueries({ queryKey: ['user', accountantId] });
      Alert.alert('نجح', 'تم تحديث صلاحية إعادة تعيين المدفوعات بنجاح');
    },
    onError: (error: any) => {
      // Revert on error
      setCanMakeReset(accountant?.canMakeReset ?? false);
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const toggleHandleExchangeRateMutation = useMutation({
    mutationFn: () => toggleAccountantHandleExchangeRate(accountantId),
    onSuccess: (response) => {
      const updatedAccountant = response.data as Accountant;
      setCanHandleExchangeRate(updatedAccountant.canHandleExchangeRate ?? false);
      queryClient.invalidateQueries({ queryKey: ['accountants'] });
      queryClient.invalidateQueries({ queryKey: ['user', accountantId] });
      Alert.alert('نجح', 'تم تحديث صلاحية إدارة سعر الصرف بنجاح');
    },
    onError: (error: any) => {
      // Revert on error
      setCanHandleExchangeRate(accountant?.canHandleExchangeRate ?? false);
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (password: string) => updateUser(accountantId, { password }),
    onSuccess: () => {
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordSection(false);
      Alert.alert('نجح', 'تم تغيير كلمة المرور بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const handleChangePassword = () => {
    const newErrors: Record<string, string> = {};

    if (!newPassword.trim()) {
      newErrors.newPassword = 'يرجى إدخال كلمة المرور الجديدة';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'يرجى تأكيد كلمة المرور';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }));
      return;
    }

    changePasswordMutation.mutate(newPassword);
  };

  useEffect(() => {
    if (accountant) {
      const accountantPhone = accountant.phone || '';
      setPhone(accountantPhone);
      // Store original value
      setOriginalPhone(accountantPhone);

      // Set permission states
      setCanMakeReset(accountant.canMakeReset ?? false);
      setCanHandleExchangeRate(accountant.canHandleExchangeRate ?? false);
    }
  }, [accountant]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !accountantId) {
      return;
    }

    // Build update data with only changed fields
    const trimmedPhone = phone.trim();
    
    if (trimmedPhone === originalPhone) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    updateMutation.mutate({
      id: accountantId,
      data: {
        phone: trimmedPhone,
      },
    });
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!accountant) {
    return (
      <ScreenContainer>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>المحاسب غير موجود</Text>
        </View>
      </ScreenContainer>
    );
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
        <InfoCard
          label="الاسم"
          value={accountant.name}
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
          textAlign="left"
        />

        <SectionHeader title="الإعدادات" />

        <Switch
          label="الحالة"
          value={accountant.status === 'active'}
          onToggle={() => toggleStatusMutation.mutate()}
          description={accountant.status === 'active' ? 'المحاسب نشط حالياً' : 'المحاسب غير نشط حالياً'}
          disabled={toggleStatusMutation.isPending}
        />

        <Switch
          label="إعادة تعيين المدفوعات"
          value={canMakeReset}
          onToggle={() => {
            toggleMakeResetMutation.mutate();
          }}
          description={
            canMakeReset
              ? 'يمكن للمحاسب إعادة تعيين مدفوعات الوكلاء'
              : 'لا يمكن للمحاسب إعادة تعيين مدفوعات الوكلاء'
          }
          disabled={toggleMakeResetMutation.isPending || accountant.status === 'inactive'}
        />

        <Switch
          label="إدارة سعر الصرف"
          value={canHandleExchangeRate}
          onToggle={() => {
            toggleHandleExchangeRateMutation.mutate();
          }}
          description={
            canHandleExchangeRate
              ? 'يمكن للمحاسب تحديث سعر الصرف'
              : 'لا يمكن للمحاسب تحديث سعر الصرف'
          }
          disabled={toggleHandleExchangeRateMutation.isPending || accountant.status === 'inactive'}
        />

        <SectionHeader title="تغيير كلمة المرور" />

        {!showPasswordSection ? (
          <Button
            title="تغيير كلمة المرور"
            onPress={() => setShowPasswordSection(true)}
            variant="outline"
          />
        ) : (
          <>
            <Input
              label="كلمة المرور الجديدة *"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
              }}
              placeholder="أدخل كلمة المرور الجديدة"
              secureTextEntry
              error={errors.newPassword}
              description="يجب أن تكون 6 أحرف على الأقل"
            />

            <Input
              label="تأكيد كلمة المرور *"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
              }}
              placeholder="أعد إدخال كلمة المرور"
              secureTextEntry
              error={errors.confirmPassword}
            />

            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button
                title="حفظ كلمة المرور"
                onPress={handleChangePassword}
                variant="primary"
                loading={changePasswordMutation.isPending}
                style={{ flex: 1 }}
              />
              <Button
                title="إلغاء"
                onPress={() => {
                  setShowPasswordSection(false);
                  setNewPassword('');
                  setConfirmPassword('');
                  setErrors((prev) => {
                    const { newPassword: _, confirmPassword: __, ...rest } = prev;
                    return rest;
                  });
                }}
                variant="outline"
                style={{ flex: 1 }}
              />
            </View>
          </>
        )}

        <Button
          title="حفظ التغييرات"
          onPress={handleSubmit}
          variant="primary"
          loading={updateMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  notFoundText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

