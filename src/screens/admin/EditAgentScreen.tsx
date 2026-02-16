/**
 * Edit Agent Screen - Unified with reusable components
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
  Switch,
  SectionHeader,
  InfoCard,
  Text,
} from '../../components';
import { 
  getUserById, 
  updateAgent, 
  updateUserStatus, 
  toggleAgentCanViewTowers,
  Agent 
} from '../../api/admin';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const EditAgentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const agentId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [commissionRate, setCommissionRate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password change
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalPhone, setOriginalPhone] = useState('');
  const [originalCommissionRate, setOriginalCommissionRate] = useState('');

  // Fetch agent data using getUserById (includes populated assignedAreas)
  const { data: userData, isLoading, refetch } = useQuery({
    queryKey: ['user', agentId],
    queryFn: () => getUserById(agentId),
    enabled: !!agentId,
  });

  const agent = userData?.data as Agent | undefined;

  useEffect(() => {
    if (agent) {
      const agentName = agent.name || '';
      const agentPhone = agent.phone || '';
      const agentCommissionRate = agent.commissionRate?.toString() || '0';
      
      setName(agentName);
      setPhone(agentPhone);
      setCommissionRate(agentCommissionRate);
      
      // Store original values
      setOriginalName(agentName);
      setOriginalPhone(agentPhone);
      setOriginalCommissionRate(agentCommissionRate);
    }
  }, [agent]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      updateAgent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['poor-agents'] });
      queryClient.invalidateQueries({ queryKey: ['user', agentId] });
      Alert.alert('نجح', 'تم تحديث الوكيل بنجاح');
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

  const toggleStatusMutation = useMutation({
    mutationFn: () => updateUserStatus(agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['poor-agents'] });
      queryClient.invalidateQueries({ queryKey: ['user', agentId] });
      Alert.alert('نجح', 'تم تحديث حالة الوكيل بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const toggleCanViewTowersMutation = useMutation({
    mutationFn: () => toggleAgentCanViewTowers(agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['poor-agents'] });
      queryClient.invalidateQueries({ queryKey: ['user', agentId] });
      Alert.alert('نجح', 'تم تحديث صلاحية عرض الأبراج بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (password: string) => updateAgent(agentId, { password }),
    onSuccess: () => {
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordSection(false);
      Alert.alert('نجح', 'تم تغيير كلمة المرور بنجاح');
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  const handleChangePassword = () => {
    const newErrors: Record<string, string> = {};

    if (!newPassword.trim()) {
      newErrors.newPassword = 'يرجى إدخال كلمة المرور الجديدة';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'يرجى تأكيد كلمة المرور';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }));
      return;
    }

    changePasswordMutation.mutate(newPassword);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }
    const rate = parseFloat(commissionRate);
    if (!commissionRate || isNaN(rate) || rate < 0 || rate > 100) {
      newErrors.commissionRate = 'يرجى إدخال نسبة عمولة صحيحة (0-100)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !agentId) {
      return;
    }

    // Build update data with only changed fields
    const updateData: any = {};
    
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const parsedCommissionRate = parseFloat(commissionRate);
    
    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }
    
    if (trimmedPhone !== originalPhone) {
      updateData.phone = trimmedPhone;
    }
    
    if (parsedCommissionRate.toString() !== originalCommissionRate) {
      updateData.commissionRate = parsedCommissionRate;
    }

    // Only submit if there are changes
    if (Object.keys(updateData).length === 0) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    updateMutation.mutate({
      id: agentId,
      data: updateData,
    });
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!agent) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Text>الوكيل غير موجود</Text>
        </View>
      </ScreenContainer>
    );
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

          <Input
            label="نسبة العمولة (%) *"
            value={commissionRate}
            onChangeText={(text) => {
              setCommissionRate(text);
              if (errors.commissionRate) setErrors({ ...errors, commissionRate: '' });
            }}
            placeholder="0"
            keyboardType="decimal-pad"
            error={errors.commissionRate}
            description="نسبة العمولة للوكيل (0-100)"
          />

          <SectionHeader title="الإعدادات" />

          <Switch
            label="الحالة"
            value={agent.status === 'active'}
            onToggle={() => toggleStatusMutation.mutate()}
            description={agent.status === 'active' ? 'الوكيل نشط حالياً' : 'الوكيل غير نشط حالياً'}
            disabled={toggleStatusMutation.isPending}
          />

          <Switch
            label="إمكانية عرض الأبراج"
            value={agent.canViewTowers}
            onToggle={() => toggleCanViewTowersMutation.mutate()}
            description={agent.canViewTowers ? 'يمكن للوكيل عرض الأبراج' : 'لا يمكن للوكيل عرض الأبراج'}
            disabled={toggleCanViewTowersMutation.isPending}
          />

          {agent.assignedAreas && agent.assignedAreas.length > 0 && (
            <>
              <SectionHeader title="المناطق المخصصة" />
              {agent.assignedAreas.map((area: any) => (
                <InfoCard
                  key={area._id}
                  label="منطقة"
                  value={area.name}
                />
              ))}
            </>
          )}

          <SectionHeader title="تغيير كلمة المرور" />

          {!showPasswordSection ? (
            <Button
              title="تغيير كلمة المرور"
              onPress={() => setShowPasswordSection(true)}
              variant="outline"
            />
          ) : (
            <>
              <Input
                label="كلمة المرور الجديدة *"
                value={newPassword}
                onChangeText={(text) => {
                  setNewPassword(text);
                  if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
                }}
                placeholder="أدخل كلمة المرور الجديدة"
                secureTextEntry
                error={errors.newPassword}
                description="يجب أن تكون 6 أحرف على الأقل"
              />

              <Input
                label="تأكيد كلمة المرور *"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                }}
                placeholder="أعد إدخال كلمة المرور"
                secureTextEntry
                error={errors.confirmPassword}
              />

              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Button
                  title="حفظ كلمة المرور"
                  onPress={handleChangePassword}
                  variant="primary"
                  loading={changePasswordMutation.isPending}
                  style={{ flex: 1 }}
                />
                <Button
                  title="إلغاء"
                  onPress={() => {
                    setShowPasswordSection(false);
                    setNewPassword('');
                    setConfirmPassword('');
                    setErrors((prev) => {
                      const { newPassword: _, confirmPassword: __, ...rest } = prev;
                      return rest;
                    });
                  }}
                  variant="outline"
                  style={{ flex: 1 }}
                />
              </View>
            </>
          )}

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

const styles = StyleSheet.create({
  // Using screenStyles.errorContainer directly
});

