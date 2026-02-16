/**
 * Admin Navigator - Unified with RTL Support
 * Reorganized: Dashboard, Menu, Messages, Settings
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { DashboardScreen } from '../screens/admin/DashboardScreen';
import { MenuScreen } from '../screens/admin/MenuScreen';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { SystemSettingsScreen } from '../screens/admin/SystemSettingsScreen';
import { MessageListScreen } from '../screens/admin/MessageListScreen';
import { SendMessageScreen } from '../screens/admin/SendMessageScreen';
import { SubscriberListScreen } from '../screens/admin/SubscriberListScreen';
import { AddSubscriberScreen } from '../screens/admin/AddSubscriberScreen';
import { EditSubscriberScreen } from '../screens/admin/EditSubscriberScreen';
import { FreeSubscriberListScreen } from '../screens/admin/FreeSubscriberListScreen';
import { AddFreeSubscriberScreen } from '../screens/admin/AddFreeSubscriberScreen';
import { EditFreeSubscriberScreen } from '../screens/admin/EditFreeSubscriberScreen';
import { AgentListScreen } from '../screens/admin/AgentListScreen';
import { PoorAgentsScreen } from '../screens/admin/PoorAgentsScreen';
import { AddAgentScreen } from '../screens/admin/AddAgentScreen';
import { EditAgentScreen } from '../screens/admin/EditAgentScreen';
import { PlanListScreen } from '../screens/admin/PlanListScreen';
import { PlanDetailsScreen } from '../screens/admin/PlanDetailsScreen';
import { AddPlanScreen } from '../screens/admin/AddPlanScreen';
import { EditPlanScreen } from '../screens/admin/EditPlanScreen';
import { AdminSettlementListScreen } from '../screens/admin/SettlementListScreen';
import { PaymentListScreen } from '../screens/admin/PaymentListScreen';
import { ExportScreen } from '../screens/admin/ExportScreen';
import { TowerListScreen } from '../screens/admin/TowerListScreen';
import { AddTowerScreen } from '../screens/admin/AddTowerScreen';
import { EditTowerScreen } from '../screens/admin/EditTowerScreen';
import { SectionListScreen } from '../screens/admin/SectionListScreen';
import { AddSectionScreen } from '../screens/admin/AddSectionScreen';
import { EditSectionScreen } from '../screens/admin/EditSectionScreen';
import { AreaListScreen } from '../screens/admin/AreaListScreen';
import { AreaDetailsScreen } from '../screens/admin/AreaDetailsScreen';
import { AddAreaScreen } from '../screens/admin/AddAreaScreen';
import { EditAreaScreen } from '../screens/admin/EditAreaScreen';
import { AccountantListScreen } from '../screens/admin/AccountantListScreen';
import { AddAccountantScreen } from '../screens/admin/AddAccountantScreen';
import { EditAccountantScreen } from '../screens/admin/EditAccountantScreen';
import { ChangePasswordScreen } from '../screens/admin/ChangePasswordScreen';
import { GlobalSearchScreen } from '../screens/common/GlobalSearchScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { stackScreenOptions, getScreenOptions } from './stackConfig';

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
      {/* الرئيسية */}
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
              options={getScreenOptions('البحث الشامل')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>

      {/* القائمة - تحتوي على جميع الشاشات */}
      <Tab.Screen
        name="Menu"
        options={{
          title: 'القائمة',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="MenuMain"
              component={MenuScreen}
              options={{ headerShown: false }}
            />

            {/* المشتركين */}
            <Stack.Screen
              name="SubscriberList"
              component={SubscriberListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddSubscriber"
              component={AddSubscriberScreen}
              options={getScreenOptions('إضافة مشترك')}
            />
            <Stack.Screen
              name="EditSubscriber"
              component={EditSubscriberScreen}
              options={getScreenOptions('تعديل مشترك')}
            />

            {/* المشتركين المجانيين */}
            <Stack.Screen
              name="FreeSubscriberList"
              component={FreeSubscriberListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddFreeSubscriber"
              component={AddFreeSubscriberScreen}
              options={getScreenOptions('إضافة مشترك مجاني')}
            />
            <Stack.Screen
              name="EditFreeSubscriber"
              component={EditFreeSubscriberScreen}
              options={getScreenOptions('تعديل مشترك مجاني')}
            />

            {/* الوكلاء */}
            <Stack.Screen
              name="AgentList"
              component={AgentListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="PoorAgents"
              component={PoorAgentsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddAgent"
              component={AddAgentScreen}
              options={getScreenOptions('إضافة وكيل')}
            />
            <Stack.Screen
              name="EditAgent"
              component={EditAgentScreen}
              options={getScreenOptions('تعديل وكيل')}
            />

            {/* الباقات */}
            <Stack.Screen
              name="PlanList"
              component={PlanListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="PlanDetails"
              component={PlanDetailsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddPlan"
              component={AddPlanScreen}
              options={getScreenOptions('إضافة باقة')}
            />
            <Stack.Screen
              name="EditPlan"
              component={EditPlanScreen}
              options={getScreenOptions('تعديل باقة')}
            />

            {/* المدفوعات */}
            <Stack.Screen
              name="PaymentList"
              component={PaymentListScreen}
              options={{ headerShown: false }}
            />

            {/* التسويات */}
            <Stack.Screen
              name="SettlementList"
              component={AdminSettlementListScreen}
              options={{ headerShown: false }}
            />

            {/* التصدير */}
            <Stack.Screen
              name="Export"
              component={ExportScreen}
              options={{ headerShown: false }}
            />

            {/* الأبراج */}
            <Stack.Screen
              name="TowerList"
              component={TowerListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddTower"
              component={AddTowerScreen}
              options={getScreenOptions('إضافة برج')}
            />
            <Stack.Screen
              name="EditTower"
              component={EditTowerScreen}
              options={getScreenOptions('تعديل برج')}
            />

            {/* الأقسام */}
            <Stack.Screen
              name="SectionList"
              component={SectionListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddSection"
              component={AddSectionScreen}
              options={getScreenOptions('إضافة قسم')}
            />
            <Stack.Screen
              name="EditSection"
              component={EditSectionScreen}
              options={getScreenOptions('تعديل قسم')}
            />

            {/* المناطق */}
            <Stack.Screen
              name="AreaList"
              component={AreaListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AreaDetails"
              component={AreaDetailsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddArea"
              component={AddAreaScreen}
              options={getScreenOptions('إضافة منطقة')}
            />
            <Stack.Screen
              name="EditArea"
              component={EditAreaScreen}
              options={getScreenOptions('تعديل منطقة')}
            />

            {/* المحاسبين */}
            <Stack.Screen
              name="AccountantList"
              component={AccountantListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddAccountant"
              component={AddAccountantScreen}
              options={getScreenOptions('إضافة محاسب')}
            />
            <Stack.Screen
              name="EditAccountant"
              component={EditAccountantScreen}
              options={getScreenOptions('تعديل محاسب')}
            />
            <Stack.Screen
              name="SystemSettings"
              component={SystemSettingsScreen}
              options={getScreenOptions('الرسائل التلقائية')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>

      {/* الرسائل */}
      <Tab.Screen
        name="Messages"
        options={{
          title: 'الرسائل',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>💬</Text>,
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
              options={getScreenOptions('إرسال رسالة')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>

      {/* الإعدادات */}
      <Tab.Screen
        name="Settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text>,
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
              options={getScreenOptions('الملف الشخصي')}
            />
            <Stack.Screen
              name="ChangePassword"
              component={ChangePasswordScreen}
              options={getScreenOptions('تغيير كلمة المرور')}
            />
            <Stack.Screen
              name="AccountantList"
              component={AccountantListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddAccountant"
              component={AddAccountantScreen}
              options={getScreenOptions('إضافة محاسب')}
            />
            <Stack.Screen
              name="EditAccountant"
              component={EditAccountantScreen}
              options={getScreenOptions('تعديل محاسب')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};
