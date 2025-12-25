/**
 * Send Message Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  Input,
  Button,
  SelectInput,
  CheckboxInput,
  LoadingSpinner,
  SectionHeader,
  InfoCard,
} from '../../components';
import { sendMessage } from '../../api/messages';
import { getAgents } from '../../api/admin';
import { getAreas } from '../../api/areas';
import { spacing } from '../../theme';

export const SendMessageScreen: React.FC = () => {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [message, setMessage] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data for dropdowns
  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getAgents(1),
  });

  const { data: areasData, isLoading: areasLoading } = useQuery({
    queryKey: ['areas'],
    queryFn: () => getAreas(1),
  });

  const agents = Array.isArray(agentsData?.data) ? agentsData.data : [];
  const areas = Array.isArray(areasData?.data) ? areasData.data : [];

  const sendMutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      Alert.alert('نجح', 'تم إرسال الرسالة بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل إرسال الرسالة');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!message.trim()) {
      newErrors.message = 'يرجى إدخال نص الرسالة';
    }
    if (
      selectedAgents.length === 0 &&
      selectedAreas.length === 0 &&
      !selectedPaymentStatus
    ) {
      newErrors.recipients = 'يرجى اختيار المستلمين على الأقل';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      return;
    }

    const recipients: any = {};
    if (selectedAgents.length > 0) {
      recipients.agents = selectedAgents;
    }
    if (selectedAreas.length > 0) {
      recipients.areas = selectedAreas;
    }
    if (selectedPaymentStatus) {
      recipients.paymentStatus = selectedPaymentStatus;
    }

    sendMutation.mutate({
      message: message.trim(),
      recipients,
    });
  };

  const getPreviewCount = (): number => {
    // This is a placeholder - in real app, you'd calculate based on filters
    let count = 0;
    if (selectedAgents.length > 0) count += selectedAgents.length;
    if (selectedAreas.length > 0) count += selectedAreas.length;
    if (selectedPaymentStatus) count += 10; // Placeholder
    return count || 0;
  };

  if (agentsLoading || areasLoading) {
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
        title="إرسال رسالة"
        subtitle="إرسال رسالة جماعية للمشتركين"
      />

      <View style={styles.form}>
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

        <SectionHeader title="اختيار المستلمين" style={styles.sectionHeader} />

        <View style={styles.recipientsSection}>
          <SelectInput
            label="الوكلاء"
            value=""
            options={agents
              .filter((agent) => !selectedAgents.includes(agent._id))
              .map((agent) => ({
                label: `${agent.name} - ${agent.phone}`,
                value: agent._id,
              }))}
            placeholder={selectedAgents.length > 0 ? `إضافة وكيل آخر (${selectedAgents.length} مختار)` : "اختر الوكلاء (اختياري)"}
            onSelect={(value) => {
              if (!selectedAgents.includes(value)) {
                setSelectedAgents([...selectedAgents, value]);
              }
            }}
          />

          {selectedAgents.length > 0 && (
            <View style={styles.selectedItems}>
              {selectedAgents.map((agentId) => {
                const agent = agents.find((a) => a._id === agentId);
                return agent ? (
                  <View key={agentId} style={styles.selectedItem}>
                    <InfoCard
                      label={agent.name}
                      value={agent.phone}
                      icon="🤝"
                      style={styles.selectedCard}
                    />
                    <Button
                      title="×"
                      onPress={() => {
                        setSelectedAgents(selectedAgents.filter((id) => id !== agentId));
                      }}
                      variant="outline"
                      style={styles.removeButton}
                    />
                  </View>
                ) : null;
              })}
            </View>
          )}

          <SelectInput
            label="المناطق"
            value=""
            options={areas
              .filter((area) => !selectedAreas.includes(area._id))
              .map((area) => ({
                label: area.name,
                value: area._id,
              }))}
            placeholder={selectedAreas.length > 0 ? `إضافة منطقة أخرى (${selectedAreas.length} مختار)` : "اختر المناطق (اختياري)"}
            onSelect={(value) => {
              if (!selectedAreas.includes(value)) {
                setSelectedAreas([...selectedAreas, value]);
              }
            }}
          />

          {selectedAreas.length > 0 && (
            <View style={styles.selectedItems}>
              {selectedAreas.map((areaId) => {
                const area = areas.find((a) => a._id === areaId);
                return area ? (
                  <View key={areaId} style={styles.selectedItem}>
                    <InfoCard
                      label={area.name}
                      value={area.assignedAgent ? area.assignedAgent.name : 'غير مخصص'}
                      icon="📍"
                      style={styles.selectedCard}
                    />
                    <Button
                      title="×"
                      onPress={() => {
                        setSelectedAreas(selectedAreas.filter((id) => id !== areaId));
                      }}
                      variant="outline"
                      style={styles.removeButton}
                    />
                  </View>
                ) : null;
              })}
            </View>
          )}

          <SelectInput
            label="حالة الدفع"
            value={selectedPaymentStatus}
            options={[
              { label: 'جميع الحالات', value: '' },
              { label: 'مدفوع', value: 'paid' },
              { label: 'غير مدفوع', value: 'unpaid' },
              { label: 'متأخر', value: 'overdue' },
            ]}
            placeholder="اختر حالة الدفع (اختياري)"
            onSelect={setSelectedPaymentStatus}
          />
        </View>

        {errors.recipients && (
          <InfoCard
            label="خطأ"
            value={errors.recipients}
            icon="⚠️"
            style={[styles.errorCard, { borderColor: colors.error }]}
          />
        )}

        <InfoCard
          label="عدد المستلمين المتوقع"
          value={`${getPreviewCount()} مستلم`}
          icon="👥"
          style={styles.previewCard}
        />

        <Button
          title="إرسال الرسالة"
          onPress={handleSubmit}
          variant="primary"
          loading={sendMutation.isPending}
          style={styles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  form: {
    width: '100%',
    gap: spacing.md,
  },
  messageInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  sectionHeader: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  recipientsSection: {
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  selectedItems: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  selectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  selectedCard: {
    flex: 1,
    marginRight: spacing.sm,
  },
  removeButton: {
    minWidth: 40,
    paddingHorizontal: spacing.sm,
  },
  errorCard: {
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  previewCard: {
    marginBottom: spacing.xl,
  },
  submitButton: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
});

