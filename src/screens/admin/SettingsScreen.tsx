/**
 * Settings Screen - Unified with reusable components
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  SectionHeader,
  InfoCard,
  ListItemWithAction,
  Button,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { spacing } from '../../theme';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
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

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="الإعدادات"
        subtitle="إدارة إعدادات الحساب والتطبيق"
      />

      <View style={styles.section}>
        <SectionHeader title="معلومات الحساب" />
        <ListItemWithAction
          title="الملف الشخصي"
          subtitle="عرض وتعديل معلوماتك الشخصية"
          icon="👤"
          onPress={() => {
            (navigation as any).navigate('Profile');
          }}
          style={styles.listItem}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title="الإعدادات" />
        <ListItemWithAction
          title="تغيير كلمة المرور"
          subtitle="تحديث كلمة المرور الحالية"
          icon="🔒"
          onPress={() => {
            (navigation as any).navigate('ChangePassword');
          }}
          style={styles.listItem}
        />
        <ListItemWithAction
          title="إدارة المحاسبين"
          subtitle="عرض وإدارة المحاسبين"
          icon="📊"
          onPress={() => {
            (navigation as any).navigate('AccountantList');
          }}
          style={styles.listItem}
        />
        <ListItemWithAction
          title="الإشعارات"
          subtitle="إدارة الإشعارات"
          icon="🔔"
          onPress={() => {
            // Navigate to notifications settings
          }}
          style={styles.listItem}
        />
      </View>

      <Button
        title="تسجيل الخروج"
        onPress={handleLogout}
        variant="outline"
        style={styles.logoutButton}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  listItem: {
    marginBottom: spacing.sm,
  },
  logoutButton: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
});

