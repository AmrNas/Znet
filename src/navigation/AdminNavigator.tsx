/**
 * Admin Navigator - Unified with RTL Support
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { colors, typography } from '../theme';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { DashboardScreen } from '../screens/admin/DashboardScreen';
import { SubscriberListScreen } from '../screens/admin/SubscriberListScreen';
import { AddSubscriberScreen } from '../screens/admin/AddSubscriberScreen';
import { EditSubscriberScreen } from '../screens/admin/EditSubscriberScreen';
import { AgentListScreen } from '../screens/admin/AgentListScreen';
import { AddAgentScreen } from '../screens/admin/AddAgentScreen';
import { EditAgentScreen } from '../screens/admin/EditAgentScreen';
import { PlanListScreen } from '../screens/admin/PlanListScreen';
import { AddPlanScreen } from '../screens/admin/AddPlanScreen';
import { EditPlanScreen } from '../screens/admin/EditPlanScreen';
import { PaymentListScreen } from '../screens/admin/PaymentListScreen';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { ChangePasswordScreen } from '../screens/admin/ChangePasswordScreen';
import { AreaListScreen } from '../screens/admin/AreaListScreen';
import { AddAreaScreen } from '../screens/admin/AddAreaScreen';
import { EditAreaScreen } from '../screens/admin/EditAreaScreen';
import { AccountantListScreen } from '../screens/admin/AccountantListScreen';
import { AddAccountantScreen } from '../screens/admin/AddAccountantScreen';
import { EditAccountantScreen } from '../screens/admin/EditAccountantScreen';
import { AdminSettlementListScreen } from '../screens/admin/SettlementListScreen';
import { TowerListScreen } from '../screens/admin/TowerListScreen';
import { AddTowerScreen } from '../screens/admin/AddTowerScreen';
import { EditTowerScreen } from '../screens/admin/EditTowerScreen';
import { SectionListScreen } from '../screens/admin/SectionListScreen';
import { EditSectionScreen } from '../screens/admin/EditSectionScreen';
import { MessageListScreen } from '../screens/admin/MessageListScreen';
import { SendMessageScreen } from '../screens/admin/SendMessageScreen';
import { ReportsScreen } from '../screens/admin/ReportsScreen';
import { GlobalSearchScreen } from '../screens/common/GlobalSearchScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { stackScreenOptions } from './stackConfig';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

export const AdminNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        options={{
          title: 'الرئيسية',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="DashboardMain"
              component={DashboardScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="GlobalSearch"
              component={GlobalSearchScreen}
              options={{
                title: 'البحث الشامل',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Subscribers"
        options={{
          title: 'المشتركين',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="SubscriberList"
              component={SubscriberListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddSubscriber"
              component={AddSubscriberScreen}
              options={{
                title: 'إضافة مشترك',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditSubscriber"
              component={EditSubscriberScreen}
              options={{
                title: 'تعديل مشترك',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Agents"
        options={{
          title: 'الوكلاء',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🤝</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="AgentList"
              component={AgentListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddAgent"
              component={AddAgentScreen}
              options={{
                title: 'إضافة وكيل',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditAgent"
              component={EditAgentScreen}
              options={{
                title: 'تعديل وكيل',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Plans"
        options={{
          title: 'الباقات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📦</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="PlanList"
              component={PlanListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddPlan"
              component={AddPlanScreen}
              options={{
                title: 'إضافة باقة',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditPlan"
              component={EditPlanScreen}
              options={{
                title: 'تعديل باقة',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Payments"
        component={PaymentListScreen}
        options={{
          title: 'المدفوعات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>💰</Text>,
        }}
      />
      <Tab.Screen
        name="Settlements"
        component={AdminSettlementListScreen}
        options={{
          title: 'التسويات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="Messages"
        options={{
          title: 'الرسائل',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>💬</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="MessageList"
              component={MessageListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="SendMessage"
              component={SendMessageScreen}
              options={{
                title: 'إرسال رسالة',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          title: 'التقارير',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="Infrastructure"
        options={{
          title: 'البنية التحتية',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>🏗️</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="InfrastructureMain"
              component={TowerListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="TowerList"
              component={TowerListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddTower"
              component={AddTowerScreen}
              options={{
                title: 'إضافة برج',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditTower"
              component={EditTowerScreen}
              options={{
                title: 'تعديل برج',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="SectionList"
              component={SectionListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="EditSection"
              component={EditSectionScreen}
              options={{
                title: 'تعديل قسم',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="AreaList"
              component={AreaListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddArea"
              component={AddAreaScreen}
              options={{
                title: 'إضافة منطقة',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditArea"
              component={EditAreaScreen}
              options={{
                title: 'تعديل منطقة',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>⚙️</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="SettingsMain"
              component={SettingsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{
                title: 'الملف الشخصي',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePasswordScreen}
              options={{
                title: 'تغيير كلمة المرور',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="AccountantList"
              component={AccountantListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddAccountant"
              component={AddAccountantScreen}
              options={{
                title: 'إضافة محاسب',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
            <Stack.Screen
              name="EditAccountant"
              component={EditAccountantScreen}
              options={{
                title: 'تعديل محاسب',
                headerShown: true,
                headerStyle: {
                  backgroundColor: colors.light,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                  fontFamily: typography.fontFamily.bold,
                },
              }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

