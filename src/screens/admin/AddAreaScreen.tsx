/**
 * Add Area Screen - Unified with reusable components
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
import { Area, createArea } from '../../api/areas';
import { Agent, getAgents } from '../../api/admin';
import { spacing } from '../../theme';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AddAreaScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [day, setDay] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Agents now handled by PaginatedSelectInput

  const createMutation = useMutation({
    mutationFn: createArea,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['areas'] });
      Alert.alert('نجح', 'تم إضافة المنطقة بنجاح', [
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
      newErrors.name = 'يرجى إدخال اسم المنطقة';
    }
    if (day && (parseInt(day) < 1 || parseInt(day) > 31)) {
      newErrors.day = 'يوم التحصيل يجب أن يكون بين 1 و 31';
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
      assignedAgent: selectedAgent || undefined,
      day: day ? parseInt(day) : undefined,
    });
  };

  // Loading handled by PaginatedSelectInput for agents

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
          label="اسم المنطقة *"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
          placeholder="مثال: المنطقة الشمالية"
          error={errors.name}
        />

        <PaginatedSelectInput
          label="الوكيل المخصص"
          value={selectedAgent}
          fetchFn={(page: number) => getAgents(page)}
          getLabel={(agent: Agent) => `${agent.name} - ${agent.phone}`}
          getValue={(agent: Agent) => agent._id}
          placeholder="اختر الوكيل (اختياري)"
          onSelect={(value: string) => {
            setSelectedAgent(value);
          }}
          error={errors.agent}
        />

        <Input
          label="يوم التحصيل"
          value={day}
          onChangeText={(text) => {
            setDay(text);
            if (errors.day) setErrors({ ...errors, day: '' });
          }}
          placeholder="1-31 (اختياري)"
          keyboardType="number-pad"
          error={errors.day}
          description="يوم الشهر المخصص لتحصيل المدفوعات"
        />

        <Button
          title="إضافة المنطقة"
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

