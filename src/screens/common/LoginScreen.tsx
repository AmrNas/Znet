/**
 * Login Screen - Based on Template Design
 */
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  ScreenContainer,
  Input,
  Button,
  LoadingSpinner,
  Text,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme';
import { API_CONFIG } from '../../api/config';

export const LoginScreen: React.FC = () => {
  const [phone, setPhone] = useState(API_CONFIG.ADMIN.PHONE);
  const [password, setPassword] = useState(API_CONFIG.ADMIN.PASSWORD);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});

  const login = useAuthStore((state) => state.login);

  const validate = (): boolean => {
    const newErrors: { phone?: string; password?: string } = {};

    if (!phone || phone.trim().length === 0) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }

    if (!password || password.trim().length === 0) {
      newErrors.password = 'يرجى إدخال كلمة المرور';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await login({ phone: phone.trim(), password });
      // Navigation will be handled by the app based on auth state
    } catch (error: any) {
      console.error('Login error details:', error);
      
      // Extract error message
      let errorMessage = 'فشل تسجيل الدخول. يرجى المحاولة مرة أخرى';
      
      if (error.response?.data) {
        // API returned an error response
        errorMessage = error.response.data.message || error.response.data.code || errorMessage;
      } else if (error.message) {
        // Error from our code
        errorMessage = error.message;
      }
      
      Alert.alert(
        'خطأ في تسجيل الدخول',
        errorMessage,
        [{ text: 'حسناً', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      backgroundColor={colors.background}
      scrollViewProps={{
        contentContainerStyle: styles.scrollContent,
      }}
    >
      <View style={styles.content}>
        {/* Logo/Title */}
        <View style={styles.header}>
          <Text style={styles.title}>Z Net</Text>
          <Text style={styles.subtitle}>نظام إدارة وكلاء Starlink</Text>
        </View>

        {/* Login Form */}
        <View style={styles.form}>
          <Input
            label="رقم الهاتف"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (errors.phone) {
                setErrors({ ...errors, phone: undefined });
              }
            }}
            placeholder="0981765555"
            keyboardType="phone-pad"
            autoCapitalize="none"
            error={errors.phone}
          />

          <Input
            label="كلمة المرور"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) {
                setErrors({ ...errors, password: undefined });
              }
            }}
            placeholder="أدخل كلمة المرور"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />

          <Button
            title="تسجيل الدخول"
            onPress={handleLogin}
            variant="primary"
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl * 2,
  },
  title: {
    fontSize: typography.fontSize.xxxl * 1.5,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  loginButton: {
    marginTop: spacing.lg,
  },
});

