/**
 * Theme Colors - Based on Template Design
 * Colors from Files/Template2/t2.html
 */
export const colors = {
  primary: '#103545',
  secondary: '#2995bc',
  accent: '#e0dfe5',
  light: '#ffffff',
  dark: '#0a1e29',
  success: '#27ae60',
  error: '#e74c3c',
  warning: '#f39c12',
  info: '#3498db',
  
  // Additional colors
  background: '#e0dfe5',
  backgroundGradient: ['#e0dfe5', '#c8d6e5'],
  cardBackground: '#f8f9fa',
  text: '#103545',
  textSecondary: '#666666',
  textLight: '#999999',
  border: 'rgba(224, 223, 229, 0.5)',
  
  // Gradients
  secondaryGradient: ['#2995bc', '#1e7a9c'],
  cardGradient: ['#ffffff', '#f8f9fa'],
  
  // Shadows
  shadowLight: 'rgba(16, 53, 69, 0.05)',
  shadowMedium: 'rgba(16, 53, 69, 0.1)',
  shadowDark: 'rgba(16, 53, 69, 0.2)',
  shadowSecondary: 'rgba(41, 149, 188, 0.3)',
};

export type Colors = typeof colors;

