/**
 * Add Agent Screen - Unified with reusable components
 */
import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  Text,
} from '../../components';
import { createAgent } from '../../api/admin';
import { spacing, colors } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AddAgentScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [commissionRate, setCommissionRate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    mutationFn: createAgent,
    onSuccess: () => {
      // Invalidate all agent queries (with or without page parameter)
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['poor-agents'] });
      queryClient.refetchQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم إضافة الوكيل بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      // Handle validation errors - show field errors in form
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        setErrors(validationErrors);
        // Also show alert with first error message
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      } else {
        // Handle other errors - show alert only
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

  const handlePasswordChange = useCallback((text: string) => {
    setPassword(text);
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: '' }));
    }
  }, [errors.password]);

  const handleCommissionRateChange = useCallback((text: string) => {
    setCommissionRate(text);
    if (errors.commissionRate) {
      setErrors(prev => ({ ...prev, commissionRate: '' }));
    }
  }, [errors.commissionRate]);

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
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
        <Input
          label="الاسم *"
          value={name}
          onChangeText={handleNameChange}
          placeholder="أدخل اسم الوكيل"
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

        <Input
          label="كلمة المرور *"
          value={password}
          onChangeText={handlePasswordChange}
          placeholder="أدخل كلمة المرور"
          secureTextEntry={!showPassword}
          error={errors.password}
          description="يجب أن تكون 6 أحرف على الأقل"
          rightIcon={
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.eyeIcon}>
                {showPassword ? '👁' : '👁'}
              </Text>
            </TouchableOpacity>
          }
        />

        <Input
          label="نسبة العمولة (%) *"
          value={commissionRate}
          onChangeText={handleCommissionRateChange}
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
          style={screenStyles.submitButton}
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
  eyeIcon: {
    fontSize: 18,
    opacity: 0.6,
  },
});

