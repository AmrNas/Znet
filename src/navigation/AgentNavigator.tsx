/**
 * Agent Navigator - Unified with RTL Support
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { colors, typography } from '../theme';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { AgentDashboardScreen } from '../screens/agent/DashboardScreen';
import { MySubscriberListScreen } from '../screens/agent/MySubscriberListScreen';
import { AgentPaymentListScreen } from '../screens/agent/PaymentListScreen';
import { AddPaymentScreen } from '../screens/agent/AddPaymentScreen';
import { AddSubscriberScreen } from '../screens/admin/AddSubscriberScreen';
import { EditSubscriberScreen } from '../screens/admin/EditSubscriberScreen';
import { SettingsScreen } from '../screens/admin/SettingsScreen';
import { AgentSettlementScreen } from '../screens/agent/SettlementScreen';
import { stackScreenOptions } from './stackConfig';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

export const AgentNavigator: React.FC = () => {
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
          title: 'مشتركي',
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
              name="PaymentList"
              component={AgentPaymentListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddPayment"
              component={AddPaymentScreen}
              options={{
                title: 'تسجيل دفعة',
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
        name="Settlements"
        component={AgentSettlementScreen}
        options={{
          title: 'التسويات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'الإعدادات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>⚙️</Text>,
        }}
      />
    </Tab.Navigator>
  );
};
