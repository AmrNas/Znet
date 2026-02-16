/**
 * Profile Screen - Unified with reusable components
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  PageHeader,
  SectionHeader,
  InfoCard,
  LoadingSpinner,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { getMe, User } from '../../api/auth';
import { colors, spacing } from '../../theme';
import { formatPhone } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const ProfileScreen: React.FC = () => {
  const { user: authUser } = useAuthStore();

  // Fetch latest user data
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => getMe(),
    enabled: !authUser,
  });

  const user: User | null = authUser || userData?.data || null;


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
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <PageHeader
        title="الملف الشخصي"
        subtitle="عرض معلوماتك الشخصية"
      />

      <View style={screenStyles.section}>
        <SectionHeader title="معلومات الحساب" />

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
          textAlign="left"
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
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  infoCard: {
    marginBottom: spacing.sm,           // 8px - less gap between cards
  },
});

