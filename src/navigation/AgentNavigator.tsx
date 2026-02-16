/**
 * Agent Navigator - Professional Unified Navigation
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { AgentDashboardScreen } from '../screens/agent/DashboardScreen';
import { MySubscriberListScreen } from '../screens/agent/MySubscriberListScreen';
import { AddPaymentScreen } from '../screens/agent/AddPaymentScreen';
import { AddSubscriberScreen } from '../screens/admin/AddSubscriberScreen';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { AgentTowerListScreen } from '../screens/agent/AgentTowerListScreen';
import { AgentPaymentListScreen } from '../screens/agent/PaymentListScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { useAuthStore } from '../store/authStore';
import { stackScreenOptions, getScreenOptions } from './stackConfig';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

export const AgentNavigator: React.FC = () => {
  const { user } = useAuthStore();
  const canViewTowers = (user as any)?.canViewTowers === true;

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={AgentDashboardScreen}
        options={{
          title: 'الرئيسية',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="MySubscribers"
        options={{
          title: 'مشتركيني',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="MySubscriberList"
              component={MySubscriberListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddSubscriber"
              component={AddSubscriberScreen}
              options={getScreenOptions('إضافة مشترك')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Payments"
        options={{
          title: 'المدفوعات',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>💰</Text>,
          headerShown: false,
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={stackScreenOptions}>
            <Stack.Screen
              name="AgentPaymentList"
              component={AgentPaymentListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddPayment"
              component={AddPaymentScreen}
              options={getScreenOptions('تسجيل دفعة')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      {canViewTowers && (
        <Tab.Screen
          name="Towers"
          component={AgentTowerListScreen}
          options={{
            title: 'الأبراج',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏗️</Text>,
            headerShown: false,
          }}
        />
      )}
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
              options={getScreenOptions('الملف الشخصي')}
            />
          </Stack.Navigator>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};
