/**
 * Profile Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ScreenContainer,
  PageHeader,
  SectionHeader,
  InfoCard,
  Input,
  Button,
  LoadingSpinner,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { getMe, updateProfile, User } from '../../api/auth';
import { colors, spacing } from '../../theme';
import { formatPhone } from '../../utils/formatters';

export const ProfileScreen: React.FC = () => {
  const { user: authUser, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(authUser?.name || '');
  const [phone, setPhone] = useState(authUser?.phone || '');
  const [email, setEmail] = useState(authUser?.email || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch latest user data
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => getMe(),
    enabled: !authUser,
  });

  const user: User | null = authUser || userData?.data || null;

  // Update local state when user changes
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name?: string; phone?: string; email?: string }) => {
      try {
        const response = await updateProfile(data);
        await updateUser(response.data);
        return response;
      } catch (error: any) {
        // If /auth/me doesn't exist, update locally for now
        // In production, you should implement the proper API endpoint
        if (error.response?.status === 404) {
          const updatedUser: User = {
            ...user!,
            ...data,
          };
          await updateUser(updatedUser);
          return { data: updatedUser } as any;
        }
        throw error;
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      setIsEditing(false);
      Alert.alert('نجح', 'تم تحديث الملف الشخصي بنجاح');
    },
    onError: (error: any) => {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تحديث الملف الشخصي');
    },
  });

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }

    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    } else if (!/^09\d{8}$/.test(phone.replace(/\s/g, ''))) {
      newErrors.phone = 'رقم الهاتف غير صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      return;
    }

    updateProfileMutation.mutate({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
    });
  };

  const handleCancel = () => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
    }
    setErrors({});
    setIsEditing(false);
  };

  const getRoleText = () => {
    switch (user?.role) {
      case 'admin':
        return 'مدير';
      case 'agent':
        return 'وكيل';
      case 'accountant':
        return 'محاسب';
      default:
        return 'غير محدد';
    }
  };

  if (isLoading && !user) {
    return <LoadingSpinner fullScreen />;
  }

  if (!user) {
    return (
      <ScreenContainer scrollable>
        <PageHeader
          title="الملف الشخصي"
          subtitle="معلومات المستخدم"
        />
        <InfoCard
          label="خطأ"
          value="لا يمكن تحميل معلومات المستخدم"
          icon="⚠️"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="الملف الشخصي"
        subtitle="عرض وتعديل معلوماتك الشخصية"
        rightAction={
          !isEditing ? (
            <Button
              title="تعديل"
              onPress={() => setIsEditing(true)}
              variant="outline"
              style={styles.editButton}
            />
          ) : null
        }
      />

      <View style={styles.section}>
        <SectionHeader title="معلومات الحساب" />

        {isEditing ? (
          <View style={styles.form}>
            <Input
              label="الاسم *"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              placeholder="أدخل الاسم"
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
              label="البريد الإلكتروني"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
              }}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.actions}>
              <Button
                title="إلغاء"
                onPress={handleCancel}
                variant="outline"
                style={styles.actionButton}
              />
              <Button
                title="حفظ"
                onPress={handleSave}
                variant="primary"
                loading={updateProfileMutation.isPending}
                style={styles.actionButton}
              />
            </View>
          </View>
        ) : (
          <View>
            <InfoCard
              label="الاسم"
              value={user.name}
              icon="👤"
              style={styles.infoCard}
            />
            <InfoCard
              label="رقم الهاتف"
              value={formatPhone(user.phone)}
              icon="📱"
              style={styles.infoCard}
            />
            {user.email && (
              <InfoCard
                label="البريد الإلكتروني"
                value={user.email}
                icon="📧"
                style={styles.infoCard}
              />
            )}
            <InfoCard
              label="الدور"
              value={getRoleText()}
              icon="🔑"
              style={styles.infoCard}
            />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  section: {
    marginTop: spacing.xl,
  },
  form: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
  editButton: {
    minWidth: 80,
  },
});

