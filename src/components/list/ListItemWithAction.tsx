/**
 * List Item With Action - Enhanced list item with smooth animations
 * عنصر قائمة محسّن مع أنيميشنات سلسة
 */
import React, { useMemo, useRef, useState } from 'react';
import { TouchableOpacity, StyleSheet, View, ViewStyle, Keyboard } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Text } from '../common/Text';
import { MarqueeText } from '../common/MarqueeText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { getShadow } from '../../theme/shadows';
import { StatusBadge } from './StatusBadge';

interface ListItemWithActionProps {
  title: string;
  subtitle?: string;
  icon?: string | React.ReactNode;
  rightComponent?: React.ReactNode;
  status?: {
    label: string;
    color: string;
  };
  onPress?: () => void;
  style?: ViewStyle;
}

const ListItemWithActionComponent: React.FC<ListItemWithActionProps> = ({
  title,
  subtitle,
  icon,
  rightComponent,
  status,
  onPress,
  style,
}) => {
  const Component = useMemo(() => (onPress ? TouchableOpacity : View), [onPress]);
  
  // Prevent multiple rapid taps - منع الضغطات المتعددة السريعة
  const [isDisabled, setIsDisabled] = useState(false);
  const lastPressTimeRef = useRef(0);
  const PRESS_THROTTLE_MS = 500; // Minimum time between presses
  
  // Reanimated values - قيم reanimated
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);
  
  // Start animations on mount and when data changes - بدء الأنيميشنات عند التحميل وتغيير البيانات
  React.useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
      mass: 1,
    });
  }, [title, subtitle, status?.label, status?.color]); // Re-animate when data changes
  
  // Handle press with throttling - معالجة الضغط مع throttling
  const handlePress = React.useCallback(() => {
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
  
  // Animated styles - الأنيميشنات المطبقة
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  
  const iconElement = useMemo(() => {
    if (!icon) return null;
    return typeof icon === 'string' ? (
      <Text style={styles.icon}>{icon}</Text>
    ) : (
      icon
    );
  }, [icon]);

  return (
    <Animated.View style={animatedStyle}>
      <Component
        onPress={handlePress}
        activeOpacity={0.7}
        disabled={isDisabled}
        style={[styles.container, isDisabled && styles.disabled, style]}
      >
      {icon && (
        <View style={styles.iconContainer}>
          {iconElement}
        </View>
      )}
      <View style={styles.content}>
        <MarqueeText text={title} textStyle={styles.title} />
        {subtitle && (
          <View style={styles.subtitleContainer}>
            {subtitle.split('\n').map((line, lineIndex) => {
              if (!line.trim()) return null;
              
              return (
                <View key={lineIndex} style={lineIndex > 0 ? styles.subtitleLine : undefined}>
                  {line.split(' • ').map((part, partIndex) => {
                    const trimmedPart = part.trim();
                    if (!trimmedPart) return null;
                    
                    // Check if part contains a colon (key: value format)
                    if (trimmedPart.includes(':')) {
                      const colonIndex = trimmedPart.indexOf(':');
                      const key = trimmedPart.substring(0, colonIndex).trim();
                      const value = trimmedPart.substring(colonIndex + 1).trim();
                      return (
                        <React.Fragment key={partIndex}>
                          {partIndex > 0 && <Text style={styles.separator}> • </Text>}
                          <Text style={[styles.subtitle, styles.keyText]}>{key}:</Text>
                          <Text style={styles.subtitle}> {value}</Text>
                        </React.Fragment>
                      );
                    }
                    
                    // Regular subtitle part
                    return (
                      <React.Fragment key={partIndex}>
                        {partIndex > 0 && <Text style={styles.separator}> • </Text>}
                        <Text style={styles.subtitle}>{trimmedPart}</Text>
                      </React.Fragment>
                    );
                  })}
                </View>
              );
            })}
          </View>
        )}
      </View>
      {status && (
        <StatusBadge 
          key={`${status.label}-${status.color}`}
          label={status.label} 
          color={status.color} 
        />
      )}
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
      </Component>
    </Animated.View>
  );
};

export const ListItemWithAction = React.memo(ListItemWithActionComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,              // 16px
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white to blend with gradient
    marginBottom: spacing.md,           // 12px
    borderRadius: borderRadius.base,    // 12px
    ...getShadow('xs'),
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,      // 8px
    backgroundColor: colors.secondary + '12',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: spacing.md,              // 12px
  },
  icon: {
    fontSize: 18,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.xxs,          // 2px
  },
  subtitleContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  subtitleLine: {
    marginTop: spacing.xxs, // 2px spacing between lines
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  separator: {
    fontSize: 12,
    color: colors.textSecondary,
    marginHorizontal: spacing.xxs,      // 2px
  },
  keyText: {
    color: colors.secondary,           // Colored key to highlight labels
    fontFamily: typography.fontFamily.medium,
  },
  right: {
    marginStart: spacing.md,            // 12px
  },
  disabled: {
    opacity: 0.6,
  },
});

