/**
 * Custom Text Component with Tajawal Font
 * Automatically applies Tajawal font to all text
 */
import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { typography } from '../../theme';

interface TextProps extends RNTextProps {
  variant?: 'regular' | 'medium' | 'bold';
}

export const Text: React.FC<TextProps> = ({ 
  style, 
  variant = 'regular',
  ...props 
}) => {
  const getFontFamily = () => {
    switch (variant) {
      case 'medium':
        return typography.fontFamily.medium;
      case 'bold':
        return typography.fontFamily.bold;
      default:
        return typography.fontFamily.regular;
    }
  };

  return (
    <RNText
      style={[
        styles.text,
        { fontFamily: getFontFamily() },
        style,
      ]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: typography.defaultFontFamily,
  },
});

