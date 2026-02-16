/**
 * Settings Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ScreenContainer,
  PageHeader,
  SectionHeader,
  ListItemWithAction,
  Button,
  Input,
  LoadingSpinner,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { getSettings, updateExchangeRate } from '../../api/settings';
import { updateAccountantExchangeRate } from '../../api/accountant';
import { spacing, colors } from '../../theme';
import { extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { Text } from '../../components';
import { screenStyles } from '../../styles/screenStyles';
import { Accountant } from '../../api/admin';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const [exchangeRate, setExchangeRate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Check if user is accountant with canHandleExchangeRate permission
  // Handle both direct property access and nested structure
  const accountantUser = user?.role === 'accountant' ? (user as any) : null;
  const isAccountantWithPermission = accountantUser && (
    accountantUser.canHandleExchangeRate === true || 
    (accountantUser as Accountant)?.canHandleExchangeRate === true
  );

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => getSettings(),
  });

  const settings = extractObjectData(data);

  React.useEffect(() => {
    if (settings?.exchangeRate) {
      setExchangeRate(settings.exchangeRate.toString());
    }
  }, [settings]);

  const updateExchangeRateMutation = useMutation({
    mutationFn: (price: number) => {
      // Use accountant endpoint if user is accountant with permission, otherwise use admin endpoint
      if (isAccountantWithPermission) {
        return updateAccountantExchangeRate(price);
      }
      return updateExchangeRate(price);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
      queryClient.invalidateQueries({ queryKey: ['accountant-summary'] });
      Alert.alert('نجح', 'تم تحديث سعر الصرف بنجاح');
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

  const handleLogout = async () => {
    await logout();
  };

  const handleUpdateExchangeRate = () => {
    const rate = parseFloat(exchangeRate);
    if (!exchangeRate || isNaN(rate) || rate <= 0) {
      setErrors({ exchangeRate: 'يرجى إدخال سعر صرف صحيح' });
      return;
    }
    setErrors({});
    updateExchangeRateMutation.mutate(rate);
  };

  const getRoleText = () => {
    switch (user?.role) {
      case 'admin':
        return 'مدير';
      case 'agent':
        return 'وكيل';
      case 'accountant':
        return 'محاسب';
      default:
        return 'غير محدد';
    }
  };

  if (isLoading && !settings) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <PageHeader
        title="الإعدادات"
        subtitle="إدارة إعدادات الحساب والتطبيق"
      />

      <View style={screenStyles.section}>
        <SectionHeader title="معلومات الحساب" />
        <ListItemWithAction
          title="الملف الشخصي"
          subtitle="عرض وتعديل معلوماتك الشخصية"
          icon="👤"
          onPress={() => {
            (navigation as any).navigate('Profile');
          }}
          style={styles.listItem}
        />
      </View>

      {(user?.role === 'admin' || isAccountantWithPermission) && (
        <View style={screenStyles.section}>
          <SectionHeader title="إعدادات النظام" />
          <Input
            label="سعر الصرف (للمحاسبة المحلية)"
            value={exchangeRate}
            onChangeText={(text) => {
              setExchangeRate(text);
              if (errors.exchangeRate) setErrors({ ...errors, exchangeRate: '' });
            }}
            placeholder="11500"
            keyboardType="decimal-pad"
            error={errors.exchangeRate}
            description="السعر المستخدم لتحويل الدولار الأمريكي إلى العملة المحلية"
          />
          <Button
            title="حفظ سعر الصرف"
            onPress={handleUpdateExchangeRate}
            variant="primary"
            loading={updateExchangeRateMutation.isPending}
            style={screenStyles.submitButton}
          />
        </View>
      )}

      <Button
        title="تسجيل الخروج"
        onPress={handleLogout}
        variant="outline"
        style={[screenStyles.submitButton, { marginTop: spacing.xl }]}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  listItem: {
    ...screenStyles.listItem,
  },
});

