/**
 * Change Password Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
} from '../../components';
import { spacing } from '../../theme';

export const ChangePasswordScreen: React.FC = () => {
  const navigation = useNavigation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!currentPassword.trim()) {
      newErrors.currentPassword = 'يرجى إدخال كلمة المرور الحالية';
    }
    if (!newPassword.trim() || newPassword.length < 6) {
      newErrors.newPassword = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    // TODO: Implement API call to change password
    // For now, just show success message
    Alert.alert('نجح', 'تم تغيير كلمة المرور بنجاح', [
      { text: 'حسناً', onPress: () => navigation.goBack() },
    ]);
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
        title="تغيير كلمة المرور"
        subtitle="قم بتحديث كلمة المرور الحالية"
      />

      <View style={styles.form}>
        <Input
          label="كلمة المرور الحالية *"
          value={currentPassword}
          onChangeText={(text) => {
            setCurrentPassword(text);
            if (errors.currentPassword) setErrors({ ...errors, currentPassword: '' });
          }}
          placeholder="أدخل كلمة المرور الحالية"
          secureTextEntry
          error={errors.currentPassword}
        />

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
          placeholder="أعد إدخال كلمة المرور الجديدة"
          secureTextEntry
          error={errors.confirmPassword}
        />

        <Button
          title="تغيير كلمة المرور"
          onPress={handleSubmit}
          variant="primary"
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

