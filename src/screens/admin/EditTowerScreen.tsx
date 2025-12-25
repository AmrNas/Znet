/**
 * Edit Tower Screen - Unified with reusable components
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
  SectionHeader,
  InfoCard,
} from '../../components';
import { getTower, updateTower, addSectionToTower, Tower } from '../../api/towers';
import { spacing } from '../../theme';

export const EditTowerScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const towerId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [sectionName, setSectionName] = useState('');
  const [sectionCapacity, setSectionCapacity] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: towerData, isLoading } = useQuery({
    queryKey: ['tower', towerId],
    queryFn: () => getTower(towerId),
    enabled: !!towerId,
  });

  const tower: Tower | undefined = towerData?.data;

  useEffect(() => {
    if (tower) {
      setName(tower.name);
      setCapacity(tower.capacity?.toString() || '');
    }
  }, [tower]);

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; capacity?: number }) =>
      updateTower(towerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      queryClient.invalidateQueries({ queryKey: ['tower', towerId] });
      Alert.alert('نجح', 'تم تحديث البرج بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث البرج');
    },
  });

  const addSectionMutation = useMutation({
    mutationFn: (data: { name: string; capacity?: number }) =>
      addSectionToTower(towerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tower', towerId] });
      queryClient.invalidateQueries({ queryKey: ['towers'] });
      Alert.alert('نجح', 'تم إضافة القسم بنجاح');
      setSectionName('');
      setSectionCapacity('');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل إضافة القسم');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال اسم البرج';
    }
    if (capacity && parseInt(capacity) <= 0) {
      newErrors.capacity = 'السعة يجب أن تكون أكبر من 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSection = (): boolean => {
    if (!sectionName.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم القسم');
      return false;
    }
    return true;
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

  const handleAddSection = () => {
    if (!validateSection()) {
      return;
    }

    addSectionMutation.mutate({
      name: sectionName.trim(),
      capacity: sectionCapacity ? parseInt(sectionCapacity) : undefined,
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
        title="تعديل البرج"
        subtitle="تعديل بيانات البرج وإدارة الأقسام"
      />

      <View style={styles.form}>
        <SectionHeader title="بيانات البرج" />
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
        />

        <Button
          title="حفظ التغييرات"
          onPress={handleSubmit}
          variant="primary"
          loading={updateMutation.isPending}
          style={styles.submitButton}
        />

        <SectionHeader title="الأقسام" style={styles.sectionHeader} />
        {tower?.sections && tower.sections.length > 0 && (
          <View style={styles.sectionsList}>
            {tower.sections.map((section) => (
              <InfoCard
                key={section._id}
                label={section.name}
                value={section.capacity ? `سعة: ${section.capacity}` : 'لا توجد سعة محددة'}
                icon="📦"
                style={styles.sectionCard}
              />
            ))}
          </View>
        )}

        <SectionHeader title="إضافة قسم جديد" style={styles.sectionHeader} />
        <Input
          label="اسم القسم *"
          value={sectionName}
          onChangeText={setSectionName}
          placeholder="مثال: القسم الأول"
        />

        <Input
          label="سعة القسم"
          value={sectionCapacity}
          onChangeText={setSectionCapacity}
          placeholder="50 (اختياري)"
          keyboardType="number-pad"
        />

        <Button
          title="إضافة القسم"
          onPress={handleAddSection}
          variant="secondary"
          loading={addSectionMutation.isPending}
          style={styles.addSectionButton}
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
  sectionHeader: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionsList: {
    marginBottom: spacing.lg,
  },
  sectionCard: {
    marginBottom: spacing.sm,
  },
  addSectionButton: {
    marginTop: spacing.md,
  },
});

