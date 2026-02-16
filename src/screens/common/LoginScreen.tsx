import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  ScreenContainer,
  Input,
  Button,
  Text,
} from '../../components';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { getShadow } from '../../theme/shadows';
import { API_CONFIG } from '../../api/config';
import { getErrorMessage, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const LoginScreen: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Shake animation for error feedback
  const translateX = useSharedValue(0);

  const login = useAuthStore((state) => state.login);

  const shake = () => {
    translateX.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withRepeat(withTiming(10, { duration: 100 }), 3, true),
      withTiming(0, { duration: 50 })
    );
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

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
      shake();
      return;
    }

    setLoading(true);
    setGeneralError(null);

    try {
      await login({ phone: phone.trim(), password });
      // Navigation handled by auth state
    } catch (error: any) {
      shake();

      // Extract Arabic message from our custom propagation
      // or fall back to standard error handler
      const errorMessage = error.arabicMessage || getErrorMessage(error);

      // Handle validation errors - display in form fields
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        setErrors(validationErrors);
        setGeneralError('يرجى التحقق من البيانات المدخلة');
      } else {
        setGeneralError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      backgroundColor={colors.background}
      withGradient
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={styles.container}>
        {/* Logo/Brand Card */}
        <View style={styles.brandCard}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>Z Net</Text>
          <Text style={styles.subtitle}>نظام إدارة وكلاء Starlink</Text>
        </View>

        {/* Login Form Card */}
        <Animated.View style={[styles.formCard, animatedStyle]}>
          {generalError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{generalError}</Text>
            </View>
          )}

          <Input
            label="رقم الهاتف"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (errors.phone) setErrors({ ...errors, phone: undefined });
              if (generalError) setGeneralError(null);
            }}
            placeholder="09*********"
            keyboardType="phone-pad"
            autoCapitalize="none"
            error={errors.phone}
          />

          <Input
            label="كلمة المرور"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errors.password) setErrors({ ...errors, password: undefined });
              if (generalError) setGeneralError(null);
            }}
            placeholder="أدخل كلمة المرور"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            error={errors.password}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.eyeIcon}>
                  {showPassword ? '👁️' : '👁️'}
                </Text>
              </TouchableOpacity>
            }
          />

          <Button
            title="تسجيل الدخول"
            onPress={handleLogin}
            variant="primary"
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
          />
        </Animated.View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  brandCard: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    paddingTop: spacing.xl,
  },
  logoContainer: {
    width: 110,
    height: 110,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    ...getShadow('md'),
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 16,
  },
  title: {
    fontSize: 28,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
    lineHeight: 36,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...getShadow('sm'),
  },
  errorBanner: {
    backgroundColor: colors.errorBg || '#FFF5F5',
    padding: spacing.md,
    borderRadius: borderRadius.base,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.error + '30',
  },
  errorBannerText: {
    color: colors.error,
    textAlign: 'center',
    fontSize: 13,
    fontFamily: typography.fontFamily.medium,
  },
  eyeIcon: {
    fontSize: 18,
    opacity: 0.6,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
});

