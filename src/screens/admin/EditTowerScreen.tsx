/**
 * Edit Tower Screen - Unified with reusable components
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
  SectionHeader,
  InfoCard,
} from '../../components';
import { getTower, updateTower, addSectionToTower, Tower } from '../../api/towers';
import { spacing } from '../../theme';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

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
  
  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalCapacity, setOriginalCapacity] = useState('');

  const { data: towerData, isLoading } = useQuery({
    queryKey: ['tower', towerId],
    queryFn: () => getTower(towerId),
    enabled: !!towerId,
  });

  const tower: Tower | undefined = towerData?.data;

  useEffect(() => {
    if (tower) {
      const towerName = tower.name || '';
      const towerCapacity = tower.capacity?.toString() || '';
      
      setName(towerName);
      setCapacity(towerCapacity);
      
      // Store original values
      setOriginalName(towerName);
      setOriginalCapacity(towerCapacity);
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
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        if (validationErrors.name) {
          Alert.alert(getErrorTitle(error), validationErrors.name);
        } else if (validationErrors.capacity) {
          Alert.alert(getErrorTitle(error), validationErrors.capacity);
        } else {
          const errorMessage = getErrorMessage(error);
          Alert.alert(getErrorTitle(error), errorMessage);
        }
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
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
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
          style={screenStyles.submitButton}
        />

        <View style={screenStyles.section}>
          <SectionHeader title="الأقسام" />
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

        </View>

        <View style={screenStyles.section}>
          <SectionHeader title="إضافة قسم جديد" />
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
          style={screenStyles.submitButton}
        />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  sectionsList: {
    marginBottom: spacing.lg,
  },
  sectionCard: {
    marginBottom: spacing.sm,
  },
});

