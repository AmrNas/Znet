/**
 * Page Template - Unified page structure
 * قالب صفحة موحد لجميع الصفحات
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ScreenContainer } from '../components/common/ScreenContainer';
import { PageHeader } from '../components/layout/PageHeader';
import { SectionHeader } from '../components/layout/SectionHeader';
import { colors, spacing } from '../theme';

interface PageTemplateProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  sections?: Array<{
    title: string;
    action?: React.ReactNode;
    content: React.ReactNode;
  }>;
  style?: ViewStyle;
}

export const PageTemplate: React.FC<PageTemplateProps> = ({
  title,
  subtitle,
  headerAction,
  children,
  scrollable = true,
  keyboardAvoiding = false,
  sections,
  style,
}) => {
  return (
    <ScreenContainer
      scrollable={scrollable}
      keyboardAvoiding={keyboardAvoiding}
      scrollViewProps={{
        contentContainerStyle: [styles.content, style],
      }}
    >
      <PageHeader title={title} subtitle={subtitle} rightAction={headerAction} />

      {sections ? (
        sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <SectionHeader title={section.title} action={section.action} />
            {section.content}
          </View>
        ))
      ) : (
        <View style={styles.childrenContainer}>{children}</View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  childrenContainer: {
    flex: 1,
  },
});

