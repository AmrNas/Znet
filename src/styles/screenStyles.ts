/**
 * Professional Unified Screen Styles
 * أنماط موحدة واحترافية لجميع الصفحات
 * 
 * Spacing Guide:
 * - Page padding: 16px (spacing.base)
 * - Section margin: 20px (spacing.lg)
 * - Card padding: 16px (spacing.base)
 * - Item margin: 12px (spacing.md)
 * - Inner spacing: 8px (spacing.sm)
 */
import { StyleSheet } from 'react-native';
import { spacing, borderRadius } from '../theme/spacing';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { getShadow } from '../theme/shadows';

const styles = {
  // ==================== LAYOUT STYLES ====================
  
  scrollContent: {
    padding: spacing.base,          // 16px - موحد
    paddingBottom: spacing.xxxl,    // 40px - للتمرير
  },
  
  content: {
    padding: spacing.base,          // 16px - موحد
    paddingBottom: spacing.xxxl,    // 40px - للتمرير
  },
  
  pageContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  // ==================== HEADER STYLES ====================
  
  header: {
    marginBottom: spacing.lg,       // 20px
  },
  
  headerTitle: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 28,
  },
  
  headerSubtitle: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: spacing.xs,          // 4px
  },
  
  // ==================== FORM STYLES ====================
  
  form: {
    width: '100%',
  },
  
  formSection: {
    marginBottom: spacing.base,     // 16px
  },
  
  formLabel: {
    fontSize: 13,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    lineHeight: 18,
    marginBottom: spacing.sm,       // 8px
  },
  
  submitButton: {
    marginTop: spacing.lg,          // 20px
  },
  
  // ==================== CARD STYLES ====================
  
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    marginBottom: spacing.md,         // 12px
    ...getShadow('sm'),
  },
  
  cardBordered: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    marginBottom: spacing.md,         // 12px
    borderWidth: 1,
    borderColor: colors.border,
  },
  
  cardHeader: {
    marginBottom: spacing.md,         // 12px
  },
  
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 22,
  },
  
  cardContent: {
    gap: spacing.sm,                  // 8px
  },
  
  // ==================== SECTION STYLES ====================
  
  section: {
    marginBottom: spacing.lg,         // 20px
  },
  
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    marginBottom: spacing.md,         // 12px
  },
  
  sectionTitle: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 22,
    marginBottom: spacing.md,         // 12px
  },
  
  sectionSubtitle: {
    fontSize: 13,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.sm,         // 8px
  },
  
  // ==================== ERROR STYLES ====================
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.base,            // 16px
    backgroundColor: colors.background,
  },
  
  errorCard: {
    backgroundColor: colors.errorBg,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    borderStartWidth: 3,
    borderStartColor: colors.error,
  },
  
  errorText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.bold,
    color: colors.error,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: spacing.sm,         // 8px
  },
  
  errorMessage: {
    fontSize: 13,
    fontFamily: typography.fontFamily.regular,
    color: colors.error,
    lineHeight: 18,
    textAlign: 'center',
  },
  
  // ==================== SUCCESS STYLES ====================
  
  successCard: {
    backgroundColor: colors.successBg,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    borderStartWidth: 3,
    borderStartColor: colors.success,
  },
  
  successText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.success,
    lineHeight: 20,
  },
  
  // ==================== WARNING STYLES ====================
  
  warningCard: {
    backgroundColor: colors.warningBg,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    borderStartWidth: 3,
    borderStartColor: colors.warning,
  },
  
  warningText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.warning,
    lineHeight: 20,
  },
  
  // ==================== INFO STYLES ====================
  
  infoCard: {
    backgroundColor: colors.infoBg,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    borderStartWidth: 3,
    borderStartColor: colors.info,
  },
  
  infoText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.info,
    lineHeight: 20,
  },
  
  // ==================== EMPTY STATE STYLES ====================
  
  emptyContainer: {
    padding: spacing.xl,              // 24px
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,       // 16px
  },
  
  emptyTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: spacing.xs,         // 4px
  },
  
  emptyText: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  
  // ==================== LIST STYLES ====================
  
  listContainer: {
    gap: spacing.md,                  // 12px
  },
  
  listItem: {
    marginBottom: spacing.md,         // 12px
  },
  
  separator: {
    height: spacing.md,               // 12px
  },
  
  listItemCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.base,  // 12px
    padding: spacing.base,            // 16px
    marginBottom: spacing.md,         // 12px
    ...getShadow('xs'),
  },
  
  // ==================== DIVIDER STYLES ====================
  
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.base,     // 16px
  },
  
  dividerThick: {
    height: spacing.xs,               // 4px
    backgroundColor: colors.gray100,
    marginVertical: spacing.base,     // 16px
  },
  
  // ==================== SPACING UTILITIES ====================
  
  mt: { marginTop: spacing.base },
  mb: { marginBottom: spacing.base },
  ml: { marginStart: spacing.base },
  mr: { marginEnd: spacing.base },
  mx: { marginHorizontal: spacing.base },
  my: { marginVertical: spacing.base },
  
  pt: { paddingTop: spacing.base },
  pb: { paddingBottom: spacing.base },
  pl: { paddingStart: spacing.base },
  pr: { paddingEnd: spacing.base },
  px: { paddingHorizontal: spacing.base },
  py: { paddingVertical: spacing.base },
  
  // ==================== FLEX UTILITIES ====================
  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,                  // 8px
  },
  
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export const screenStyles = StyleSheet.create(styles);

