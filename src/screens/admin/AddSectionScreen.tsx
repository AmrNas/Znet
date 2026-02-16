/**
 * Add Section Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  PaginatedSelectInput,
  LoadingSpinner,
} from '../../components';
import { addSectionToTower, Tower } from '../../api/towers';
import { getTowers } from '../../api/towers';
import { spacing } from '../../theme/spacing';
import { colors } from '../../theme/colors';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AddSectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [selectedTower, setSelectedTower] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Towers now handled by PaginatedSelectInput

  const createMutation = useMutation({
    mutationFn: ({ towerId, data }: { towerId: string; data: { name: string; capacity: number } }) =>
      addSectionToTower(towerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] });
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      Alert.alert('نجح', 'تم إضافة القسم بنجاح', [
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
    if (!selectedTower) {
      newErrors.tower = 'يرجى اختيار البرج';
    }
    if (!capacity.trim()) {
      newErrors.capacity = 'السعة يجب أن يتم إدخالها';
    } else {
      const capacityNum = parseInt(capacity.trim());
      if (isNaN(capacityNum) || capacityNum < 0) {
        newErrors.capacity = 'السعة يجب أن تكون رقماً أكبر من أو يساوي 0';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    createMutation.mutate({
      towerId: selectedTower,
      data: {
        name: name.trim(),
        capacity: parseInt(capacity.trim()),
      },
    });
  };

  // Loading handled by PaginatedSelectInput for towers

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
        <PaginatedSelectInput
          label="البرج *"
          value={selectedTower}
          fetchFn={(page: number) => getTowers(page)}
          getLabel={(tower: Tower) => `${tower.name}${tower.area && typeof tower.area === 'object' ? ` - ${tower.area.name}` : ''}`}
          getValue={(tower: Tower) => tower._id}
          placeholder="اختر البرج"
          onSelect={(value: string) => {
            setSelectedTower(value);
            if (errors.tower) setErrors({ ...errors, tower: '' });
          }}
          error={errors.tower}
        />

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
          label="السعة *"
          value={capacity}
          onChangeText={(text) => {
            setCapacity(text);
            if (errors.capacity) setErrors({ ...errors, capacity: '' });
          }}
          placeholder="50"
          keyboardType="number-pad"
          error={errors.capacity}
          description="عدد المشتركين المتوقعين في هذا القسم"
        />

        <Button
          title="إضافة القسم"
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

