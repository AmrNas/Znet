/**
 * Unified Spacing System - Professional margins and padding
 * نظام هوامش موحد واحترافي
 */
import { spacing } from './spacing';

export const margins = {
  // Page margins
  page: spacing.xl,
  pageHorizontal: spacing.xl,
  pageVertical: spacing.lg,
  
  // Section margins
  section: spacing.xl,
  sectionTop: spacing.xl,
  sectionBottom: spacing.lg,
  
  // Component margins
  component: spacing.md,
  componentSmall: spacing.sm,
  componentLarge: spacing.lg,
  
  // Grid gaps
  gridGap: spacing.md,
  gridGapSmall: spacing.sm,
  gridGapLarge: spacing.lg,
};

export const paddings = {
  // Container paddings
  container: spacing.xl,
  containerHorizontal: spacing.xl,
  containerVertical: spacing.lg,
  
  // Card paddings
  card: spacing.lg,
  cardSmall: spacing.md,
  cardLarge: spacing.xl,
  
  // Input paddings
  input: spacing.md,
  inputHorizontal: spacing.lg,
  inputVertical: spacing.md,
  
  // Button paddings
  button: spacing.md,
  buttonHorizontal: spacing.xl,
  buttonVertical: spacing.md,
};

export const gaps = {
  // Form gaps
  form: spacing.lg,
  formField: spacing.md,
  
  // List gaps
  list: spacing.sm,
  listItem: spacing.sm,
  
  // Grid gaps
  grid: spacing.md,
  gridSmall: spacing.sm,
  gridLarge: spacing.lg,
};

