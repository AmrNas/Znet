/**
 * Menu Screen - Professional menu for all admin features
 * شاشة القائمة - قائمة احترافية لجميع ميزات المدير
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  PageHeader,
  SectionHeader,
  ListItemWithAction,
} from '../../components';
import { colors, spacing } from '../../theme';

interface MenuItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  screen: string;
  params?: any;
  section: string;
}

const menuItems: MenuItem[] = [
  // المشتركين والوكلاء
  {
    id: 'subscribers',
    title: 'المشتركين',
    subtitle: 'إدارة جميع المشتركين',
    icon: '👥',
    screen: 'SubscriberList',
    section: 'إدارة',
  },
  {
    id: 'free-subscribers',
    title: 'المشتركين المجانيين',
    subtitle: 'إدارة المشتركين المجانيين',
    icon: '🎁',
    screen: 'FreeSubscriberList',
    section: 'إدارة',
  },
  {
    id: 'agents',
    title: 'الوكلاء',
    subtitle: 'إدارة جميع الوكلاء',
    icon: '🤝',
    screen: 'AgentList',
    section: 'إدارة',
  },
  {
    id: 'poor-agents',
    title: 'الوكلاء غير المخصصين',
    subtitle: 'الوكلاء بدون مناطق مخصصة',
    icon: '👤',
    screen: 'PoorAgents',
    section: 'إدارة',
  },
  {
    id: 'plans',
    title: 'الباقات',
    subtitle: 'إدارة جميع الباقات',
    icon: '📦',
    screen: 'PlanList',
    section: 'إدارة',
  },
  // المدفوعات والتسويات
  {
    id: 'payments',
    title: 'المدفوعات',
    subtitle: 'إدارة جميع المدفوعات',
    icon: '💰',
    screen: 'PaymentList',
    section: 'مالية',
  },
  {
    id: 'settlements',
    title: 'التسويات',
    subtitle: 'إدارة تسويات الوكلاء',
    icon: '📊',
    screen: 'SettlementList',
    section: 'مالية',
  },
  {
    id: 'export',
    title: 'تصدير البيانات',
    subtitle: 'تصدير المدفوعات والمشتركين',
    icon: '📤',
    screen: 'Export',
    section: 'مالية',
  },
  // البنية التحتية
  {
    id: 'towers',
    title: 'الأبراج',
    subtitle: 'إدارة الأبراج والأقسام',
    icon: '🏗️',
    screen: 'TowerList',
    section: 'البنية التحتية',
  },
  {
    id: 'areas',
    title: 'المناطق',
    subtitle: 'إدارة جميع المناطق',
    icon: '📍',
    screen: 'AreaList',
    section: 'البنية التحتية',
  },
  {
    id: 'sections',
    title: 'الأقسام',
    subtitle: 'إدارة جميع الأقسام',
    icon: '📋',
    screen: 'SectionList',
    section: 'البنية التحتية',
  },
  // إدارة النظام
  {
    id: 'accountants',
    title: 'المحاسبين',
    subtitle: 'إدارة المحاسبين',
    icon: '📊',
    screen: 'AccountantList',
    section: 'النظام',
  },
  {
    id: 'system-settings',
    title: 'الرسائل التلقائية',
    subtitle: 'إعداد رسائل تجديد الاشتراك',
    icon: '🤖',
    screen: 'SystemSettings',
    section: 'النظام',
  },
];

export const MenuScreen: React.FC = () => {
  const navigation = useNavigation();

  const sections = Array.from(new Set(menuItems.map((item) => item.section)));

  const handleItemPress = (item: MenuItem) => {
    (navigation as any).navigate(item.screen, item.params);
  };

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="القائمة"
        subtitle="جميع الميزات والخيارات المتاحة"
      />

      {sections.map((section) => {
        const sectionItems = menuItems.filter((item) => item.section === section);
        return (
          <View key={section} style={styles.section}>
            <SectionHeader title={section} />
            {sectionItems.map((item) => (
              <ListItemWithAction
                key={item.id}
                title={item.title}
                subtitle={item.subtitle}
                icon={item.icon}
                onPress={() => handleItemPress(item)}
                style={styles.listItem}
              />
            ))}
          </View>
        );
      })}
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
  listItem: {
    marginBottom: spacing.sm,
  },
});

