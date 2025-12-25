/**
 * Edit Area Screen - Unified with reusable components
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
  SelectInput,
  LoadingSpinner,
} from '../../components';
import { getAreas, updateArea, Area } from '../../api/areas';
import { getAgents } from '../../api/admin';
import { spacing } from '../../theme';

export const EditAreaScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const areaId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [day, setDay] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch area data
  const { data: areasData, isLoading: areaLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
    enabled: !!areaId,
  });

  // Fetch agents for dropdown
  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getAgents(1),
  });

  const areas: Area[] = areasData?.data || [];
  const area = areas.find((a) => a._id === areaId);
  const agents = Array.isArray(agentsData?.data) ? agentsData.data : [];

  useEffect(() => {
    if (area) {
      setName(area.name);
      setSelectedAgent(area.assignedAgent?._id || '');
      setDay(area.day?.toString() || '');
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
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث المنطقة');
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

    updateMutation.mutate({
      name: name.trim(),
      assignedAgent: selectedAgent || undefined,
      day: day ? parseInt(day) : undefined,
    });
  };

  if (areaLoading || agentsLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: styles.scrollContent,
      }}
    >
      <PageHeader
        title="تعديل المنطقة"
        subtitle="تعديل بيانات المنطقة"
      />

      <View style={styles.form}>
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

        <SelectInput
          label="الوكيل المخصص"
          value={selectedAgent}
          options={agents.map((agent) => ({
            label: `${agent.name} - ${agent.phone}`,
            value: agent._id,
          }))}
          placeholder="اختر الوكيل (اختياري)"
          onSelect={(value) => {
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

