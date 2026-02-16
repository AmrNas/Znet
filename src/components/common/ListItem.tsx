/**
 * Modern List Item Component - Based on Template Design
 */
import React, { useRef, useCallback, useState } from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ViewStyle,
  Keyboard,
} from 'react-native';
import { Text } from './Text';
import { MarqueeText } from './MarqueeText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface ListItemProps {
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  style?: ViewStyle;
  isLast?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({
  title,
  subtitle,
  icon,
  onPress,
  rightComponent,
  style,
  isLast = false,
}) => {
  const Component = onPress ? TouchableOpacity : View;
  
  // Prevent multiple rapid taps - منع الضغطات المتعددة السريعة
  const [isDisabled, setIsDisabled] = useState(false);
  const lastPressTimeRef = useRef(0);
  const PRESS_THROTTLE_MS = 500; // Minimum time between presses
  
  // Handle press with throttling - معالجة الضغط مع throttling
  const handlePress = useCallback(() => {
    if (!onPress || isDisabled) return;
    
    const now = Date.now();
    const timeSinceLastPress = now - lastPressTimeRef.current;
    
    // Prevent rapid multiple taps - منع الضغطات المتعددة السريعة
    if (timeSinceLastPress < PRESS_THROTTLE_MS) {
      return;
    }
    
    // Mark as disabled and update last press time
    setIsDisabled(true);
    lastPressTimeRef.current = now;
    
    // Dismiss keyboard first - إخفاء لوحة المفاتيح أولاً
    Keyboard.dismiss();
    
    // Small delay to ensure keyboard is dismissed before navigation
    // تأخير صغير لضمان إخفاء لوحة المفاتيح قبل التنقل
    setTimeout(() => {
      // Execute the press handler
      onPress();
      
      // Reset disabled flag after a delay
      setTimeout(() => {
        setIsDisabled(false);
      }, PRESS_THROTTLE_MS);
    }, 100);
  }, [onPress, isDisabled]);

  return (
    <Component
      onPress={handlePress}
      activeOpacity={0.7}
      disabled={isDisabled}
      style={[styles.container, !isLast && styles.borderBottom, isDisabled && styles.disabled, style]}
    >
      {icon && (
        <View style={styles.iconContainer}>
          {typeof icon === 'string' ? (
            <Text style={styles.iconText}>{icon}</Text>
          ) : (
            icon
          )}
        </View>
      )}
      <View style={styles.content}>
        <MarqueeText text={title} textStyle={styles.title} />
        {subtitle && <MarqueeText text={subtitle} textStyle={styles.subtitle} />}
      </View>
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
    </Component>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white to blend with gradient
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    shadowColor: colors.shadowLight,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  borderBottom: {
    borderBottomWidth: 0,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(41, 149, 188, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  right: {
    marginLeft: spacing.md,
  },
  disabled: {
    opacity: 0.6,
  },
});

