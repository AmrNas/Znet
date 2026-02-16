/**
 * Confirmation Modal Component - Professional Design
 * مودال التأكيد - تصميم احترافي
 */
import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Text } from './Text';
import { Button } from './Button';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getShadow } from '../../theme/shadows';

interface ConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'secondary' | 'outline';
  danger?: boolean; // If true, confirm button will be red/danger style
  loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  confirmVariant = 'primary',
  danger = false,
  loading = false,
}) => {
  // Reanimated values
  const translateY = useSharedValue(600);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);

  // Animate modal when visible changes
  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
        mass: 1,
      });
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
    } else {
      opacity.value = withTiming(0, {
        duration: 250,
        easing: Easing.in(Easing.cubic),
      });
      translateY.value = withTiming(600, {
        duration: 250,
        easing: Easing.in(Easing.cubic),
      });
      scale.value = withTiming(0.9, {
        duration: 250,
        easing: Easing.in(Easing.cubic),
      });
    }
  }, [visible]);

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  // Animated styles
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleCancel}
          disabled={loading}
        />
        <Animated.View 
          style={[styles.content, contentStyle]} 
          onStartShouldSetResponder={() => true}
        >
          <View style={styles.header}>
            <Text variant="bold" style={styles.title}>{title}</Text>
            {!loading && (
              <TouchableOpacity onPress={handleCancel}>
                <Text variant="bold" style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.body}>
            <Text variant="regular" style={styles.message}>{message}</Text>
          </View>

          <View style={styles.actions}>
            <Button
              title={cancelText}
              onPress={handleCancel}
              variant="outline"
              disabled={loading}
              style={styles.cancelButton}
            />
            <Button
              title={confirmText}
              onPress={handleConfirm}
              variant={danger ? 'primary' : confirmVariant}
              loading={loading}
              style={[
                styles.confirmButton,
                danger && styles.dangerButton,
              ]}
              textStyle={danger ? styles.dangerButtonText : undefined}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  content: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    width: '100%',
    maxWidth: 400,
    ...getShadow('lg'),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    flex: 1,
  },
  closeButton: {
    fontSize: 24,
    color: colors.textSecondary,
    marginLeft: spacing.md,
  },
  body: {
    padding: spacing.xl,
  },
  message: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    lineHeight: 24,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    padding: spacing.xl,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  cancelButton: {
    flex: 1,
  },
  confirmButton: {
    flex: 1,
  },
  dangerButton: {
    backgroundColor: colors.error,
  },
  dangerButtonText: {
    color: colors.white,
  },
});
