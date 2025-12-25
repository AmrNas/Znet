/**
 * Main Navigator (After Authentication)
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { AdminNavigator } from './AdminNavigator';
import { AgentNavigator } from './AgentNavigator';
import { AccountantNavigator } from './AccountantNavigator';

const Stack = createStackNavigator();

export const MainNavigator: React.FC = () => {
  const user = useAuthStore((state) => state.user);

  const getNavigator = () => {
    switch (user?.role) {
      case 'admin':
        return <Stack.Screen name="Admin" component={AdminNavigator} />;
      case 'agent':
        return <Stack.Screen name="Agent" component={AgentNavigator} />;
      case 'accountant':
        return <Stack.Screen name="Accountant" component={AccountantNavigator} />;
      default:
        return <Stack.Screen name="Admin" component={AdminNavigator} />;
    }
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {getNavigator()}
    </Stack.Navigator>
  );
};

