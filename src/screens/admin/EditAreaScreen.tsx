/**
 * Edit Area Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  PaginatedSelectInput,
  LoadingSpinner,
} from '../../components';
import { getArea, updateArea, Area } from '../../api/areas';
import { Agent, getAgents } from '../../api/admin';
import { spacing } from '../../theme';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const EditAreaScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const areaId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [day, setDay] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalAgent, setOriginalAgent] = useState('');
  const [originalDay, setOriginalDay] = useState('');

  // Fetch area data
  const { data: areaData, isLoading: areaLoading } = useQuery({
    queryKey: ['area', areaId],
    queryFn: () => getArea(areaId),
    enabled: !!areaId,
  });

  const area: Area | undefined = areaData?.data;
  // Agents now handled by PaginatedSelectInput

  useEffect(() => {
    if (area) {
      const areaName = area.name || '';
      const areaAgent = area.assignedAgent?._id || '';
      const areaDay = area.day?.toString() || '';

      setName(areaName);
      setSelectedAgent(areaAgent);
      setDay(areaDay);

      // Store original values
      setOriginalName(areaName);
      setOriginalAgent(areaAgent);
      setOriginalDay(areaDay);
    }
  }, [area]);

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; assignedAgent?: string; day?: number }) =>
      updateArea(areaId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['areas'] });
      Alert.alert('نجح', 'تم تحديث المنطقة بنجاح', [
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

    // Build update data with only changed fields
    const updateData: any = {};

    const trimmedName = name.trim();
    const trimmedAgent = selectedAgent || '';
    const parsedDay = day ? parseInt(day) : undefined;

    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }

    if (trimmedAgent !== originalAgent) {
      updateData.assignedAgent = trimmedAgent || undefined;
    }

    const originalDayNum = originalDay ? parseInt(originalDay) : undefined;
    if (parsedDay !== originalDayNum) {
      updateData.day = parsedDay;
    }

    // Only submit if there are changes
    if (Object.keys(updateData).length === 0) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    updateMutation.mutate(updateData);
  };

  if (areaLoading) {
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

