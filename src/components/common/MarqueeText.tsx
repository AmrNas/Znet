/**
 * Marquee Text Component - Scrolling text for long content
 * مكون نص متحرك للجمل الطويلة
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, LayoutChangeEvent, I18nManager } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface MarqueeTextProps {
  text: string;
  style?: any;
  textStyle?: any;
  speed?: number; // Pixels per second
  delay?: number; // Delay before starting animation (ms)
}

export const MarqueeText: React.FC<MarqueeTextProps> = ({
  text,
  style,
  textStyle,
  speed = 50, // Default: 50 pixels per second
  delay = 1000, // Default: 1 second delay
}) => {
  const containerWidth = useSharedValue(0);
  const textWidth = useSharedValue(0);
  const translateX = useSharedValue(0);
  const shouldAnimate = useSharedValue(false);
  const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Measure container width
  const onContainerLayout = (event: LayoutChangeEvent) => {
    containerWidth.value = event.nativeEvent.layout.width;
    checkIfNeedsAnimation();
  };

  // Measure text width
  const onTextLayout = (event: LayoutChangeEvent) => {
    textWidth.value = event.nativeEvent.layout.width;
    checkIfNeedsAnimation();
  };

  // Check if text needs scrolling
  const checkIfNeedsAnimation = () => {
    if (containerWidth.value > 0 && textWidth.value > 0) {
      shouldAnimate.value = textWidth.value > containerWidth.value;
      
      if (shouldAnimate.value) {
        // Calculate animation distance
        const distance = textWidth.value - containerWidth.value + 20; // Add padding
        
        // Start animation after delay
        delayTimeoutRef.current = setTimeout(() => {
          // Reset position
          translateX.value = 0;
          
          // Animate to the left (or right for RTL)
          const targetX = I18nManager.isRTL ? distance : -distance;
          
          translateX.value = withRepeat(
            withTiming(
              targetX,
              {
                duration: (distance / speed) * 1000, // Convert to milliseconds
                easing: Easing.linear,
              }
            ),
            -1, // Infinite repeat
            false // Don't reverse
          );
        }, delay);
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
      }
      cancelAnimation(translateX);
    };
  }, []);

  // Reset animation when text changes
  useEffect(() => {
    cancelAnimation(translateX);
    translateX.value = 0;
    if (delayTimeoutRef.current) {
      clearTimeout(delayTimeoutRef.current);
    }
    checkIfNeedsAnimation();
  }, [text]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View
      style={[styles.container, style]}
      onLayout={onContainerLayout}
    >
      <Animated.View
        style={[styles.textWrapper, animatedStyle]}
        onLayout={onTextLayout}
      >
        <Text
          variant="medium"
          style={[styles.text, textStyle]}
          numberOfLines={1}
        >
          {text}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    flex: 1,
    minWidth: 0,
  },
  textWrapper: {
    flexDirection: 'row',
  },
  text: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 20,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
});
