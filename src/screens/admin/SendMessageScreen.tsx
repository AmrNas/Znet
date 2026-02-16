/**
 * Send Message Screen - Unified with reusable components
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
  LoadingSpinner,
  SectionHeader,
  InfoCard,
  MultiSelectInput,
} from '../../components';
import { sendMessage } from '../../api/messages';
import { getAgents } from '../../api/admin';
import { getSubscribers } from '../../api/subscribers';
import { getAreas } from '../../api/areas';
import { getTowers } from '../../api/towers';
import { spacing } from '../../theme';
import { colors } from '../../theme/colors';
import { extractArrayData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const SendMessageScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'all' | 'agents' | 'subscribers' | 'area' | 'towers'>('all');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedTowers, setSelectedTowers] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch areas for area selection
  const { data: areasData, isLoading: areasLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
    enabled: messageType === 'area',
  });

  // Extract areas (handles field selector variations)
  const areas = extractArrayData(areasData);

  // Fetch towers for towers selection
  const { data: towersData, isLoading: towersLoading } = useQuery({
    queryKey: ['towers-all'], // Use a distinct key to fetch all towers for multi-select
    queryFn: () => getTowers(1),
    enabled: messageType === 'towers',
  });

  const towers = extractArrayData(towersData);

  const sendMutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      Alert.alert('نجح', 'تم إرسال الرسالة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      console.error('Send message error:', error);
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        setErrors(validationErrors);
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      } else {
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage || 'حدث خطأ أثناء إرسال الرسالة');
      }
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!message.trim()) {
      newErrors.message = 'يرجى إدخال نص الرسالة';
    }
    if (messageType === 'area' && !selectedArea) {
      newErrors.area = 'يرجى اختيار المنطقة';
    }
    if (messageType === 'towers' && selectedTowers.length === 0) {
      newErrors.towers = 'يرجى اختيار برج واحد على الأقل';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    // Build payload based on message type
    const payload: any = {
      message: message.trim(),
      type: messageType,
    };

    // Only include area if type is 'area' and area is selected
    if (messageType === 'area') {
      if (!selectedArea) {
        Alert.alert('خطأ', 'يرجى اختيار المنطقة');
        return;
      }
      payload.area = selectedArea;
    }

    // Only include towers if type is 'towers'
    if (messageType === 'towers') {
      if (selectedTowers.length === 0) {
        Alert.alert('خطأ', 'يرجى اختيار برج واحد على الأقل');
        return;
      }
      payload.towers = selectedTowers;
    }

    console.log('Sending message with payload:', payload);
    sendMutation.mutate(payload);
  };

  const getRecipientCount = (): string => {
    switch (messageType) {
      case 'all':
        return 'الجميع (وكلاء + مشتركين)';
      case 'agents':
        return 'جميع الوكلاء';
      case 'subscribers':
        return 'جميع المشتركين';
      case 'area':
        const selectedAreaObj = (areas as any[]).find((a: any) => a._id === selectedArea);
        return selectedAreaObj ? `المنطقة: ${selectedAreaObj.name}` : 'يرجى اختيار المنطقة';
      case 'towers':
        return selectedTowers.length > 0 ? `${selectedTowers.length} أبراج مختارة` : 'لم يتم اختيار أبراج';
      default:
        return 'غير محدد';
    }
  };

  const isLoading = (messageType === 'area' && areasLoading) || (messageType === 'towers' && towersLoading);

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
          label="نص الرسالة *"
          value={message}
          onChangeText={(text) => {
            setMessage(text);
            if (errors.message) setErrors({ ...errors, message: '' });
          }}
          placeholder="أدخل نص الرسالة..."
          multiline
          numberOfLines={6}
          error={errors.message}
          style={styles.messageInput}
        />

        <View style={screenStyles.section}>
          <SectionHeader title="نوع الإرسال" />
        </View>

        <SelectInput
          label="اختر نوع الإرسال *"
          value={messageType}
          options={[
            { label: 'الجميع (وكلاء + مشتركين)', value: 'all' },
            { label: 'جميع الوكلاء', value: 'agents' },
            { label: 'جميع المشتركين', value: 'subscribers' },
            { label: 'حسب المنطقة', value: 'area' },
            { label: 'أبراج محددة (الأبراج)', value: 'towers' },
          ]}
          placeholder="اختر نوع الإرسال"
          onSelect={(value) => {
            setMessageType(value as any);
            if (value !== 'area') {
              setSelectedArea('');
            }
            if (value !== 'towers') {
              setSelectedTowers([]);
            }
            setErrors({});
          }}
        />

        {messageType === 'area' && (
          <View style={screenStyles.section}>
            <SectionHeader title="اختيار المنطقة" />

            <SelectInput
              label="المنطقة *"
              value={selectedArea}
              options={[
                { label: 'اختر المنطقة', value: '' },
                ...(Array.isArray(areas) ? (areas as any[]).map((area: any) => ({
                  label: area.name,
                  value: area._id,
                })) : []),
              ]}
              placeholder="اختر المنطقة"
              onSelect={(value) => {
                setSelectedArea(value);
                if (errors.area) setErrors({ ...errors, area: '' });
              }}
              error={errors.area}
            />

            {selectedArea && (
              <InfoCard
                label="ملاحظة"
                value="سيتم إرسال الرسالة للوكيل المخصص للمنطقة وجميع المشتركين في أبراج هذه المنطقة"
                icon="ℹ️"
                style={styles.infoCard}
              />
            )}
          </View>
        )}

        {messageType === 'towers' && (
          <View style={screenStyles.section}>
            <SectionHeader title="اختيار الأبراج" />

            <MultiSelectInput
              label="الأبراج (يمكنك اختيار أكثر من واحد) *"
              values={selectedTowers}
              options={Array.isArray(towers) ? towers.map((tower: any) => ({
                label: tower.area?.name ? `${tower.name} (${tower.area.name})` : tower.name,
                value: tower._id,
              })) : []}
              placeholder="اختر الأبراج..."
              onSelect={(newValues) => {
                setSelectedTowers(newValues);
                if (errors.towers) setErrors({ ...errors, towers: '' });
              }}
              error={errors.towers}
            />

            {selectedTowers.length > 0 && (
              <InfoCard
                label="ملاحظة"
                value="سيتم إرسال الرسالة لجميع المشتركين في الأبراج المختارة"
                icon="ℹ️"
                style={styles.infoCard}
              />
            )}
          </View>
        )}

        <InfoCard
          label="المستلمون"
          value={getRecipientCount()}
          icon="👥"
          style={styles.previewCard}
        />

        <Button
          title="إرسال الرسالة"
          onPress={handleSubmit}
          variant="primary"
          loading={sendMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  messageInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  infoCard: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  previewCard: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
});
