/**
 * Example Screens - أمثلة على استخدام المكونات الموحدة
 * 
 * هذا الملف يحتوي على أمثلة عملية لكيفية استخدام:
 * - PageTemplate
 * - ListPageTemplate
 * - Layout Components
 * - List Components
 */

import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  PageTemplate,
  ListPageTemplate,
  StatCard,
  ListItemWithAction,
  SectionHeader,
  ActionButton,
  InfoCard,
} from '../components';
import { colors, spacing } from '../theme';

// ============================================
// مثال 1: Dashboard Screen باستخدام PageTemplate
// ============================================
export const ExampleDashboardScreen = () => {
  const navigation = useNavigation();

  return (
    <PageTemplate
      title="لوحة التحكم"
      subtitle="نظرة عامة على النظام"
      headerAction={
        <ActionButton
          title="تحديث"
          onPress={() => console.log('Refresh')}
          variant="secondary"
          compact
        />
      }
      sections={[
        {
          title: "الإحصائيات",
          content: (
            <View style={styles.statsGrid}>
              <StatCard
                icon="👥"
                title="إجمالي المشتركين"
                value={150}
                label="مشترك نشط"
                variant="default"
              />
              <StatCard
                icon="✅"
                title="المشتركين النشطين"
                value={145}
                label="مشترك"
                variant="success"
              />
              <StatCard
                icon="💰"
                title="إجمالي الإيرادات"
                value="$5000"
                label="دولار"
                variant="default"
              />
              <StatCard
                icon="⚠️"
                title="المشتركين المتأخرين"
                value={5}
                label="مشترك"
                variant="error"
              />
            </View>
          ),
        },
        {
          title: "معلومات سريعة",
          content: (
            <View>
              <InfoCard
                label="آخر تحديث"
                value="منذ ساعتين"
                icon="🕐"
              />
              <InfoCard
                label="الحالة"
                value="كل الأنظمة تعمل بشكل طبيعي"
                icon="✅"
              />
            </View>
          ),
        },
      ]}
    />
  );
};

// ============================================
// مثال 2: List Screen باستخدام ListPageTemplate
// ============================================
export const ExampleSubscriberListScreen = () => {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // بيانات وهمية
  const subscribers = [
    { _id: '1', name: 'أحمد محمد', phone: '0981765555', plan: { name: 'Premium' }, status: 'paid' },
    { _id: '2', name: 'محمد علي', phone: '0981765556', plan: { name: 'Basic' }, status: 'unpaid' },
    { _id: '3', name: 'علي حسن', phone: '0981765557', plan: { name: 'Premium' }, status: 'overdue' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return colors.success;
      case 'unpaid':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'unpaid':
        return 'غير مدفوع';
      case 'overdue':
        return 'متأخر';
      default:
        return status;
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  return (
    <ListPageTemplate
      title="المشتركين"
      subtitle="إدارة جميع المشتركين"
      addButtonTitle="+ إضافة"
      onAddPress={() => {
        (navigation as any).navigate('AddSubscriber');
      }}
      data={subscribers}
      renderItem={(item) => (
        <ListItemWithAction
          title={item.name}
          subtitle={`${item.phone} • ${item.plan.name}`}
          icon="👤"
          status={{
            label: getStatusText(item.status),
            color: getStatusColor(item.status),
          }}
          onPress={() => {
            (navigation as any).navigate('EditSubscriber', { id: item._id });
          }}
        />
      )}
      searchValue={searchText}
      onSearchChange={setSearchText}
      searchPlaceholder="ابحث بالاسم أو رقم الهاتف..."
      showFilter
      onFilterPress={() => console.log('Filter pressed')}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      emptyIcon="👥"
      emptyTitle="لا يوجد مشتركين"
      emptyMessage="ابدأ بإضافة مشترك جديد"
    />
  );
};

// ============================================
// مثال 3: صفحة بسيطة مع Sections
// ============================================
export const ExampleSettingsScreen = () => {
  return (
    <PageTemplate
      title="الإعدادات"
      sections={[
        {
          title: "معلومات الحساب",
          content: (
            <View>
              <InfoCard label="الاسم" value="أحمد محمد" icon="👤" />
              <InfoCard label="رقم الهاتف" value="0981765555" icon="📱" />
              <InfoCard label="الدور" value="مدير" icon="🔑" />
            </View>
          ),
        },
        {
          title: "الإعدادات",
          content: (
            <View>
              <ListItemWithAction
                title="تغيير كلمة المرور"
                subtitle="تحديث كلمة المرور الحالية"
                icon="🔒"
                onPress={() => console.log('Change password')}
              />
              <ListItemWithAction
                title="الإشعارات"
                subtitle="إدارة الإشعارات"
                icon="🔔"
                onPress={() => console.log('Notifications')}
              />
            </View>
          ),
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
});

