/**
 * Edit Plan Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  LoadingSpinner,
} from '../../components';
import { getPlan, updatePlan, Plan } from '../../api/plans';
import { spacing } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const EditPlanScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const planId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [priceUSD, setPriceUSD] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalPriceUSD, setOriginalPriceUSD] = useState('');
  const [originalDescription, setOriginalDescription] = useState('');

  const { data: planData, isLoading } = useQuery({
    queryKey: ['plan', planId],
    queryFn: () => getPlan(planId),
    enabled: !!planId,
  });

  const planDetails = planData?.data;
  const plan: Plan | undefined = planDetails?.plan;

  useEffect(() => {
    if (plan) {
      const planName = plan.name || '';
      const planPrice = plan.priceUSD.toString();
      const planDesc = plan.description || '';
      
      setName(planName);
      setPriceUSD(planPrice);
      setDescription(planDesc);
      
      // Store original values
      setOriginalName(planName);
      setOriginalPriceUSD(planPrice);
      setOriginalDescription(planDesc);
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

    // Build update data with only changed fields
    const updateData: any = {};
    
    const trimmedName = name.trim();
    const parsedPriceUSD = parseFloat(priceUSD);
    const trimmedDescription = description.trim() || '';
    
    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }
    
    if (Math.abs(parsedPriceUSD - parseFloat(originalPriceUSD)) > 0.01) {
      updateData.priceUSD = parsedPriceUSD;
    }
    
    if (trimmedDescription !== originalDescription) {
      updateData.description = trimmedDescription || undefined;
    }

    // Only submit if there are changes
    if (Object.keys(updateData).length === 0) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    updateMutation.mutate(updateData);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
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
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({});

