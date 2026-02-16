/**
 * Add Tower Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  PaginatedSelectInput,
  LoadingSpinner,
} from '../../components';
import { createTower } from '../../api/towers';
import { Area, getAreas } from '../../api/areas';
import { spacing } from '../../theme';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AddTowerScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Areas now handled by PaginatedSelectInput

  const createMutation = useMutation({
    mutationFn: createTower,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      Alert.alert('نجح', 'تم إضافة البرج بنجاح', [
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
      newErrors.name = 'يرجى إدخال اسم البرج';
    }
    if (!selectedArea) {
      newErrors.area = 'يرجى اختيار المنطقة';
    }
    if (capacity && capacity.trim()) {
      const capacityNum = parseInt(capacity.trim());
      if (isNaN(capacityNum) || capacityNum <= 0) {
        newErrors.capacity = 'السعة يجب أن تكون رقماً أكبر من 0';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    const payload: { name: string; area: string; capacity?: number } = {
      name: name.trim(),
      area: selectedArea,
    };

    if (capacity && capacity.trim()) {
      const capacityNum = parseInt(capacity.trim());
      if (!isNaN(capacityNum) && capacityNum > 0) {
        payload.capacity = capacityNum;
      }
    }

    createMutation.mutate(payload);
  };

  // Loading handled by PaginatedSelectInput for areas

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
          label="اسم البرج *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="مثال: البرج الشمالي"
          error={errors.name}
        />

        <PaginatedSelectInput
          label="المنطقة *"
          value={selectedArea}
          fetchFn={(page: number) => getAreas(page)}
          getLabel={(area: Area) => area.name}
          getValue={(area: Area) => area._id}
          placeholder="اختر المنطقة"
          onSelect={(value: string) => {
            setSelectedArea(value);
            if (errors.area) setErrors({ ...errors, area: '' });
          }}
          error={errors.area}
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
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({});

