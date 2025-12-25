/**
 * Accountant Navigator - Unified with RTL Support
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { colors, typography } from '../theme';
import { CustomTabBar } from '../components/navigation/CustomTabBar';
import { AccountantDashboardScreen } from '../screens/accountant/DashboardScreen';
import { AccountantPaymentListScreen } from '../screens/accountant/PaymentListScreen';
import { AccountantSettlementListScreen } from '../screens/accountant/SettlementListScreen';
import { FinancialReportsScreen } from '../screens/accountant/FinancialReportsScreen';

const Tab = createBottomTabNavigator();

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
        component={AccountantPaymentListScreen}
        options={{
          title: 'المدفوعات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>💰</Text>,
        }}
      />
      <Tab.Screen
        name="Settlements"
        component={AccountantSettlementListScreen}
        options={{
          title: 'التسويات',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📊</Text>,
        }}
      />
      <Tab.Screen
        name="FinancialReports"
        component={FinancialReportsScreen}
        options={{
          title: 'التقارير',
          tabBarIcon: () => <Text style={{ fontSize: 22 }}>📈</Text>,
        }}
      />
    </Tab.Navigator>
  );
};

