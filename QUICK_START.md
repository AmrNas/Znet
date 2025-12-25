# دليل البدء السريع - Z Net Mobile App

## 🚀 البدء السريع

### 1. إنشاء المشروع

```bash
# باستخدام React Native CLI
npx react-native init Znet --template react-native-template-typescript

# أو باستخدام Expo
npx create-expo-app Znet --template
```

### 2. تثبيت المكتبات الأساسية

```bash
cd Znet
npm install

# Navigation
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npm install react-native-gesture-handler react-native-reanimated react-native-screens react-native-safe-area-context

# State Management & API
npm install @tanstack/react-query axios @react-native-async-storage/async-storage

# Forms & State
npm install react-hook-form zustand

# UI Library
npm install react-native-paper react-native-vector-icons

# Utilities
npm install date-fns
```

### 3. إعداد API Client

إنشاء ملف `src/api/config.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://45.9.61.216/api/v1',
  TIMEOUT: 10000,
};
```

إنشاء ملف `src/api/client.ts`:

```typescript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from './config';

const client = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      // Navigate to login
    }
    return Promise.reject(error);
  }
);

export default client;
```

### 4. إنشاء Auth API

إنشاء ملف `src/api/auth.ts`:

```typescript
import client from './client';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    user: {
      _id: string;
      name: string;
      phone: string;
      role: 'admin' | 'agent' | 'accountant';
    };
    token: string;
  };
}

export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await client.post<LoginResponse>('/auth/login', credentials);
  return response.data;
};

export const logout = async (): Promise<void> => {
  await client.post('/auth/logout');
};

export const getMe = async () => {
  const response = await client.get('/auth/me');
  return response.data;
};
```

### 5. إنشاء Auth Store

إنشاء ملف `src/store/authStore.ts`:

```typescript
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, LoginRequest } from '../api/auth';

interface User {
  _id: string;
  name: string;
  phone: string;
  role: 'admin' | 'agent' | 'accountant';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (credentials) => {
    try {
      const response = await login(credentials);
      const { user, token } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      set({
        user,
        token,
        isAuthenticated: true,
      });
    } catch (error) {
      throw error;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  initialize: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },
}));
```

### 6. إنشاء Login Screen

إنشاء ملف `src/screens/common/LoginScreen.tsx`:

```typescript
import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, TextInput, Text } from 'react-native-paper';
import { useAuthStore } from '../../store/authStore';

export const LoginScreen = () => {
  const [phone, setPhone] = useState('0981765555');
  const [password, setPassword] = useState('superadmin12345@SUPER');
  const [loading, setLoading] = useState(false);
  
  const login = useAuthStore((state) => state.login);

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert('خطأ', 'يرجى إدخال رقم الهاتف وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      await login({ phone, password });
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>
        Z Net
      </Text>
      <TextInput
        label="رقم الهاتف"
        value={phone}
        onChangeText={setPhone}
        mode="outlined"
        style={styles.input}
        keyboardType="phone-pad"
      />
      <TextInput
        label="كلمة المرور"
        value={password}
        onChangeText={setPassword}
        mode="outlined"
        secureTextEntry
        style={styles.input}
      />
      <Button
        mode="contained"
        onPress={handleLogin}
        loading={loading}
        style={styles.button}
      >
        تسجيل الدخول
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    textAlign: 'center',
    marginBottom: 40,
    color: '#103545',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 20,
    paddingVertical: 8,
  },
});
```

### 7. تشغيل التطبيق

```bash
# Android
npm run android

# iOS
npm run ios
```

## 📚 الخطوات التالية

1. ✅ إعداد Navigation
2. ✅ إنشاء Splash Screen
3. ✅ بناء Dashboard Screens
4. ✅ ربط جميع APIs
5. ✅ إضافة Search & Filter
6. ✅ تكامل WhatsApp

## 🔗 روابط مفيدة

- [API Documentation](https://documenter.getpostman.com/view/28836077/2sB3dWqkyj)
- [API Config](./API_CONFIG.md)
- [Implementation Plan](./IMPLEMENTATION_PLAN.md)
- [Technical Specs](./TECHNICAL_SPECS.md)

---

**ملاحظة:** تأكد من تحديث `API_BASE_URL` في `src/api/config.ts` قبل البدء.

