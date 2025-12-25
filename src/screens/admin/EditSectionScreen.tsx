/**
 * Edit Section Screen - Unified with reusable components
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
  LoadingSpinner,
} from '../../components';
import { getSections, updateSection } from '../../api/sections';
import { Section } from '../../api/towers';
import { spacing } from '../../theme';

export const EditSectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const sectionId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: sectionsData, isLoading } = useQuery({
    queryKey: ['sections'],
    queryFn: () => getSections(),
    enabled: !!sectionId,
  });

  const sections: Section[] = sectionsData?.data || [];
  const section = sections.find((s) => s._id === sectionId);

  useEffect(() => {
    if (section) {
      setName(section.name);
      setCapacity(section.capacity?.toString() || '');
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
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث القسم');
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

    updateMutation.mutate({
      name: name.trim(),
      capacity: capacity ? parseInt(capacity) : undefined,
    });
  };

  if (isLoading) {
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
        title="تعديل القسم"
        subtitle="تعديل بيانات القسم"
      />

      <View style={styles.form}>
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

