/**
 * Page Header Component - Clean Minimal Design with Transitions
 * رأس نظيف وبسيط مع انتقالات
 */
import React, { useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  ViewStyle, 
  I18nManager,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { TouchableOpacity } from 'react-native';
import { Text } from '../common/Text';
import { colors, spacing, typography } from '../../theme';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  leftAction?: React.ReactNode;
  showBack?: boolean;
  variant?: 'default' | 'primary' | 'transparent';
  size?: 'default' | 'large';
  style?: ViewStyle;
}

const PageHeaderComponent: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  rightAction,
  leftAction,
  showBack = false,
  style,
}) => {
  const navigation = useNavigation();
  
  // Animation values
  const barHeight = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(10);

  // Animate on focus
  useFocusEffect(
    useCallback(() => {
      // Reset
      barHeight.value = 0;
      contentOpacity.value = 0;
      contentTranslateY.value = 10;

      // Animate bar (grows from top)
      barHeight.value = withTiming(20, { duration: 250, easing: Easing.out(Easing.cubic) });
      
      // Animate content (fade + slide up)
      contentOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
      contentTranslateY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
    }, [])
  );

  // Animated styles
  const barStyle = useAnimatedStyle(() => ({
    height: barHeight.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        {/* Back Button or Left Action (in RTL, appears on right side) */}
        {showBack && !leftAction ? (
          <Animated.View style={[contentStyle, styles.leftActionSection]}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>➡️</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : leftAction ? (
          <Animated.View style={[contentStyle, styles.leftActionSection]}>
            {leftAction}
          </Animated.View>
        ) : null}
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <Animated.View style={[styles.accentBar, barStyle]} />
            <Animated.View style={contentStyle}>
              <Text variant="bold" style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </Animated.View>
          </View>
          {subtitle && (
            <Animated.View style={contentStyle}>
              <Text variant="regular" style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            </Animated.View>
          )}
        </View>
        
        {/* Right Action (in RTL, appears on left side) */}
        {rightAction && (
          <Animated.View style={[contentStyle, styles.actionSection]}>
            {rightAction}
          </Animated.View>
        )}
      </View>
    </View>
  );
};

export const PageHeader = React.memo(PageHeaderComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    minHeight: 64,
  },
  
  titleSection: {
    flex: 1,
  },
  
  titleRow: {
    flexDirection: I18nManager.isRTL ? 'row' : 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  
  accentBar: {
    width: 3,
    height: 20,
    backgroundColor: colors.secondary,
    borderRadius: 2,
  },
  
  title: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 24,
  },
  
  subtitle: {
    fontSize: 12,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 16,
    marginTop: 2,
    marginStart: spacing.sm + 3,
  },
  
  leftActionSection: {
    marginEnd: spacing.md,
  },
  
  actionSection: {
    marginStart: spacing.md,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: colors.text,
    lineHeight: 22,
    textAlign: 'center',
    includeFontPadding: false,
  },
});

