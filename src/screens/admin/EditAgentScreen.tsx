/**
 * Edit Agent Screen - Unified with reusable components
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
import { getAgents, updateAgent, Agent } from '../../api/admin';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export const EditAgentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const agentId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch agent data
  const { data: agentsData, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getAgents(1),
  });

  const agent = agentsData?.data?.find((a) => a._id === agentId);

  useEffect(() => {
    if (agent) {
      setName(agent.name);
      setPhone(agent.phone);
    }
  }, [agent]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      updateAgent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      Alert.alert('نجح', 'تم تحديث الوكيل بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث الوكيل');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !agentId) {
      return;
    }

    updateMutation.mutate({
      id: agentId,
      data: {
        name: name.trim(),
        phone: phone.trim(),
      },
    });
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!agent) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>الوكيل غير موجود</Text>
      </View>
    );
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
        title="تعديل الوكيل"
        subtitle="تعديل بيانات الوكيل"
      />

      <View style={styles.form}>
          <Input
            label="الاسم *"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors({ ...errors, name: '' });
            }}
            placeholder="أدخل اسم الوكيل"
            error={errors.name}
          />

          <Input
            label="رقم الهاتف *"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (errors.phone) setErrors({ ...errors, phone: '' });
            }}
            placeholder="0981765555"
            keyboardType="phone-pad"
            error={errors.phone}
          />

          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>نسبة العمولة:</Text>
            <Text style={styles.infoValue}>{agent.commissionRate}%</Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.infoLabel}>الحالة:</Text>
            <Text
              style={[
                styles.infoValue,
                agent.status === 'active' ? styles.activeStatus : styles.inactiveStatus,
              ]}
            >
              {agent.status === 'active' ? 'نشط' : 'غير نشط'}
            </Text>
          </View>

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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.xl,
  },
  form: {
    width: '100%',
  },
  infoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },
  activeStatus: {
    color: colors.success,
  },
  inactiveStatus: {
    color: colors.textSecondary,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.xxxl,
  },
});

