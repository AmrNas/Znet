/**
 * Edit Section Screen - Unified with reusable components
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
import { getSections, updateSection } from '../../api/sections';
import { Section } from '../../api/towers';
import { spacing } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const EditSectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const sectionId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalCapacity, setOriginalCapacity] = useState('');

  const { data: sectionsData, isLoading } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
    enabled: !!sectionId,
  });

  const sections: Section[] = sectionsData?.data || [];
  const section = sections.find((s) => s._id === sectionId);

  useEffect(() => {
    if (section) {
      const sectionName = section.name || '';
      const sectionCapacity = section.capacity?.toString() || '';
      
      setName(sectionName);
      setCapacity(sectionCapacity);
      
      // Store original values
      setOriginalName(sectionName);
      setOriginalCapacity(sectionCapacity);
    }
  }, [section]);

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; capacity?: number }) =>
      updateSection(sectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      Alert.alert('نجح', 'تم تحديث القسم بنجاح', [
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
      newErrors.name = 'يرجى إدخال اسم القسم';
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

    // Build update data with only changed fields
    const updateData: any = {};
    
    const trimmedName = name.trim();
    const parsedCapacity = capacity ? parseInt(capacity) : undefined;
    const originalCapacityNum = originalCapacity ? parseInt(originalCapacity) : undefined;
    
    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }
    
    if (parsedCapacity !== originalCapacityNum) {
      updateData.capacity = parsedCapacity;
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
          label="اسم القسم *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="مثال: القسم الأول"
          error={errors.name}
        />

        <Input
          label="السعة"
          value={capacity}
          onChangeText={(text) => {
            setCapacity(text);
            if (errors.capacity) setErrors({ ...errors, capacity: '' });
          }}
          placeholder="50 (اختياري)"
          keyboardType="number-pad"
          error={errors.capacity}
          description="عدد المشتركين المتوقعين في هذا القسم"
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

