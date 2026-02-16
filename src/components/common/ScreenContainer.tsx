/**
 * Screen Container Component with SafeAreaView
 * Provides consistent safe area handling and styling
 */
import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  ScrollView,
  ScrollViewProps,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing } from '../../theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  scrollable?: boolean;
  scrollViewProps?: ScrollViewProps;
  keyboardAvoiding?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  backgroundColor?: string;
  withGradient?: boolean;
}

// GradientWrapper component defined outside to prevent recreation on every render
const GradientWrapper: React.FC<{ 
  children: React.ReactNode;
  withGradient: boolean;
  backgroundColor: string;
}> = React.memo(({ children, withGradient, backgroundColor }) => {
  if (withGradient) {
    return (
      <LinearGradient
        colors={colors.gradients.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradientWrapper}
      >
        {children}
      </LinearGradient>
    );
  }
  return <View style={[styles.gradientWrapper, { backgroundColor }]}>{children}</View>;
});

GradientWrapper.displayName = 'GradientWrapper';

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  style,
  scrollable = false,
  scrollViewProps,
  keyboardAvoiding = false,
  edges = ['top'],
  backgroundColor = colors.background,
  withGradient = true, // Default to gradient for professional look
}) => {
  // Calculate bottom padding for scrollable content to account for tab bar
  // We'll use a fixed value since SafeAreaView with edges already handles safe areas
  // Tab bar height is approximately 60px
  const tabBarHeight = 60;
  // Add extra padding to ensure content is not covered by tab bar
  const bottomPadding = scrollable ? tabBarHeight + spacing.xl : 0;
  
  // SafeAreaView background should match the content background
  // Use first gradient color or solid background
  const safeAreaBackground = withGradient 
    ? colors.gradients.background[0] 
    : backgroundColor;

  if (keyboardAvoiding) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: safeAreaBackground }]}
        edges={edges}
      >
        <GradientWrapper withGradient={withGradient} backgroundColor={backgroundColor}>
          <KeyboardAvoidingView
            style={[styles.keyboardView, { backgroundColor: 'transparent' }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            {scrollable ? (
              <ScrollView
                style={[styles.scrollView, { backgroundColor: 'transparent' }]}
                contentContainerStyle={[
                  styles.scrollContent,
                  bottomPadding > 0 && { paddingBottom: bottomPadding },
                  scrollViewProps?.contentContainerStyle,
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                {...scrollViewProps}
              >
                <View style={[styles.content, style]}>
                  {children}
                </View>
              </ScrollView>
            ) : (
              <View style={[styles.content, style]}>
                {children}
              </View>
            )}
          </KeyboardAvoidingView>
        </GradientWrapper>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: safeAreaBackground }]}
      edges={edges}
    >
      <GradientWrapper withGradient={withGradient} backgroundColor={backgroundColor}>
        {scrollable ? (
          <ScrollView
            style={[styles.scrollView, { backgroundColor: 'transparent' }]}
            contentContainerStyle={[
              styles.scrollContent,
              bottomPadding > 0 && { paddingBottom: bottomPadding },
              scrollViewProps?.contentContainerStyle,
            ]}
            showsVerticalScrollIndicator={false}
            {...scrollViewProps}
          >
            <View style={[styles.content, style]}>
              {children}
            </View>
          </ScrollView>
        ) : (
          <View style={[styles.content, style]}>
            {children}
          </View>
        )}
      </GradientWrapper>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientWrapper: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
  },
});

