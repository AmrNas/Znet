/**
 * Accountant Navigator - Professional Unified Navigation
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { AccountantDashboardScreen } from '../screens/accountant/DashboardScreen';
import { AccountantPaymentListScreen } from '../screens/accountant/PaymentListScreen';
import { AccountantSettlementListScreen } from '../screens/accountant/SettlementListScreen';
import { AccountantUnpaidSubscribersScreen } from '../screens/accountant/UnpaidSubscribersScreen';
import { AccountantAgentsScreen } from '../screens/accountant/AgentsScreen';
import { AccountantExportScreen } from '../screens/accountant/ExportScreen';
import { AgentPaymentsScreen } from '../screens/accountant/AgentPaymentsScreen';
import { AccountantAreaListScreen } from '../screens/accountant/AreaListScreen';
import { AccountantAreaDetailsScreen } from '../screens/accountant/AreaDetailsScreen';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { stackScreenOptions, getScreenOptions } from './stackConfig';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

export const AccountantNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={AccountantDashboardScreen}
        options={{
          title: 'الرئيسية',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="Payments"
        options={{
          title: 'المدفوعات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>💰</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="PaymentList"
              component={AccountantPaymentListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="UnpaidSubscribers"
              component={AccountantUnpaidSubscribersScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Agents"
              component={AccountantAgentsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AgentPayments"
              component={AgentPaymentsScreen}
              options={getScreenOptions('مدفوعات الوكيل')}
            />
            <Stack.Screen
              name="AreaList"
              component={AccountantAreaListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AreaDetails"
              component={AccountantAreaDetailsScreen}
              options={{ headerShown: false }}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Settlements"
        component={AccountantSettlementListScreen}
        options={{
          title: 'التسويات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="Export"
        options={{
          title: 'التصدير',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📤</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="ExportMain"
              component={AccountantExportScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AgentPayments"
              component={AgentPaymentsScreen}
              options={getScreenOptions('مدفوعات الوكيل')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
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
          </Stack.Navigator>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

