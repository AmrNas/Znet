/**
 * Export Screen for Accountant - For exporting data as Excel files
 */
import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import {
    ScreenContainer,
    PageHeader,
    SectionHeader,
    Button,
    Text,
    SelectInput,
} from '../../components';
import { getAccountantAreas } from '../../api/accountant';
import { Area } from '../../api/areas';

import { colors, spacing, borderRadius, typography } from '../../theme';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

import { extractArrayData } from '../../utils/apiResponse';

export const AccountantExportScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportType, setExportType] = useState<'payments' | 'subscribers' | null>(null);
    const [selectedArea, setSelectedArea] = useState<string>('');
    const [isExporting, setIsExporting] = useState(false);

    // Fetch areas for export filter
    const { data: areasData } = useQuery({
        queryKey: ['accountant-areas'],
        queryFn: () => getAccountantAreas(1),
    });

    const areas: Area[] = extractArrayData(areasData);

    const handleExport = async (type: 'subscribers' | 'payments') => {
        setExportType(type);
        setShowExportModal(true);
    };

    const handleConfirmExport = async () => {
        setShowExportModal(false);
        setIsExporting(true);

        try {
            const token = await import('../../store/authStore').then(m => m.useAuthStore.getState().token);
            if (!token) throw new Error('No auth token found');

            const dateStr = new Date().toISOString().split('T')[0];
            let url = '';
            let filename = '';

            // Base URL configuration
            const { API_CONFIG } = await import('../../api/config');
            const baseUrl = API_CONFIG.BASE_URL;

            if (exportType === 'payments') {
                if (selectedArea) {
                    url = `${baseUrl}/exports/payments/area/${selectedArea}`;
                    const areaName = areas.find((a) => a._id === selectedArea)?.name || selectedArea;
                    filename = `payments-${areaName}-${dateStr}.xlsx`;
                } else {
                    url = `${baseUrl}/exports/payments`;
                    filename = `payments-${dateStr}.xlsx`;
                }
            } else {
                if (selectedArea) {
                    url = `${baseUrl}/exports/subscribers/area/${selectedArea}`;
                    const areaName = areas.find((a) => a._id === selectedArea)?.name || selectedArea;
                    filename = `subscribers-${areaName}-${dateStr}.xlsx`;
                } else {
                    url = `${baseUrl}/exports/subscribers`;
                    filename = `subscribers-${dateStr}.xlsx`;
                }
            }

            // Ensure directory exists (optional, but good practice)
            const fileUri = FileSystem.cacheDirectory + filename;

            // Use downloadAsync to stream the file directly to storage
            const downloadResult = await FileSystem.downloadAsync(
                url,
                fileUri,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (downloadResult.status !== 200) {
                throw new Error(`Failed to download file. Status: ${downloadResult.status}`);
            }

            // Check if sharing is available
            const isSharingAvailable = await Sharing.isAvailableAsync();

            if (isSharingAvailable) {
                // Open share dialog
                await Sharing.shareAsync(fileUri, {
                    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    dialogTitle: `مشاركة ${exportType === 'payments' ? 'المدفوعات' : 'المشتركين'}`,
                    UTI: 'com.microsoft.excel.xlsx',
                });

                setIsExporting(false);
                setSelectedArea('');
            } else {
                // Fallback: Save to document directory and show message
                const documentUri = FileSystem.documentDirectory + filename;

                // Move from cache to document directory
                await FileSystem.moveAsync({
                    from: fileUri,
                    to: documentUri
                });

                Alert.alert(
                    'تم التصدير بنجاح ✅',
                    `تم حفظ الملف: ${filename}\n\n` +
                    (Platform.OS === 'android'
                        ? '📂 للوصول للملف:\n' +
                        'Android/data/com.znet/files'
                        : `📍 الموقع:\n${documentUri}`),
                    [{ text: 'حسناً', style: 'default' }]
                );

                setIsExporting(false);
                setSelectedArea('');
            }
        } catch (error: any) {
            console.error('Export error:', error);
            Alert.alert(getErrorTitle(error), getErrorMessage(error) || 'فشل في تصدير الملف');
            setIsExporting(false);
        }
    };

    return (
        <ScreenContainer
            scrollable
            scrollViewProps={{
                contentContainerStyle: screenStyles.scrollContent,
            }}
        >
            <PageHeader
                title="تصدير البيانات"
                subtitle="تصدير المدفوعات والمشتركين كملفات Excel"
            />

            {/* Export Info */}
            <View style={styles.infoContainer}>
                <Text style={styles.infoIcon}>📊</Text>
                <Text variant="regular" style={styles.infoText}>
                    يمكنك تصدير البيانات كملفات Excel ومشاركتها مباشرة عبر تطبيقات أخرى
                    أو حفظها في جهازك.
                </Text>
            </View>

            {/* Export Buttons */}
            <View style={styles.section}>
                <SectionHeader title="اختر نوع البيانات للتصدير" />

                <View style={styles.exportCards}>
                    {/* Payments Export Card */}
                    <View style={styles.exportCard}>
                        <View style={styles.exportCardHeader}>
                            <Text style={styles.exportCardIcon}>💳</Text>
                            <View style={styles.exportCardInfo}>
                                <Text variant="bold" style={styles.exportCardTitle}>المدفوعات</Text>
                                <Text variant="regular" style={styles.exportCardSubtitle}>
                                    تصدير سجل المدفوعات
                                </Text>
                            </View>
                        </View>
                        <Button
                            title={isExporting && exportType === 'payments' ? 'جاري التصدير...' : 'تصدير المدفوعات'}
                            onPress={() => handleExport('payments')}
                            variant="primary"
                            style={styles.exportCardButton}
                            loading={isExporting && exportType === 'payments'}
                            disabled={isExporting}
                        />
                    </View>

                    {/* Subscribers Export Card */}
                    <View style={styles.exportCard}>
                        <View style={styles.exportCardHeader}>
                            <Text style={styles.exportCardIcon}>👥</Text>
                            <View style={styles.exportCardInfo}>
                                <Text variant="bold" style={styles.exportCardTitle}>المشتركين</Text>
                                <Text variant="regular" style={styles.exportCardSubtitle}>
                                    تصدير قائمة المشتركين مع بياناتهم الكاملة
                                </Text>
                            </View>
                        </View>
                        <Button
                            title={isExporting && exportType === 'subscribers' ? 'جاري التصدير...' : 'تصدير المشتركين'}
                            onPress={() => handleExport('subscribers')}
                            variant="primary"
                            style={styles.exportCardButton}
                            loading={isExporting && exportType === 'subscribers'}
                            disabled={isExporting}
                        />
                    </View>
                </View>
            </View>

            {/* Tips Section */}
            <View style={styles.tipsSection}>
                <SectionHeader title="نصائح" />
                <View style={styles.tipCard}>
                    <Text style={styles.tipIcon}>💡</Text>
                    <Text variant="regular" style={styles.tipText}>
                        يمكنك تحديد منطقة معينة لتصدير بياناتها فقط
                    </Text>
                </View>
                <View style={styles.tipCard}>
                    <Text style={styles.tipIcon}>📤</Text>
                    <Text variant="regular" style={styles.tipText}>
                        بعد التصدير، ستظهر قائمة المشاركة لإرسال الملف
                    </Text>
                </View>
            </View>

            {/* Export Modal */}
            <Modal
                visible={showExportModal}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    setShowExportModal(false);
                    setSelectedArea('');
                }}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { paddingBottom: insets.bottom + spacing.lg }]}>
                        <View style={styles.modalHeader}>
                            <Text variant="bold" style={styles.modalTitle}>
                                {exportType === 'payments' ? 'تصدير المدفوعات' : 'تصدير المشتركين'}
                            </Text>
                            <TouchableOpacity onPress={() => {
                                setShowExportModal(false);
                                setSelectedArea('');
                            }}>
                                <Text style={styles.modalClose}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            <SelectInput
                                label="المنطقة (اختياري)"
                                value={selectedArea}
                                options={[
                                    { label: 'جميع المناطق', value: '' },
                                    ...areas.map((area) => ({
                                        label: area.name,
                                        value: area._id,
                                    })),
                                ]}
                                onSelect={setSelectedArea}
                            />
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <Button
                                title="إلغاء"
                                onPress={() => {
                                    setShowExportModal(false);
                                    setSelectedArea('');
                                }}
                                variant="secondary"
                                style={styles.modalButton}
                            />
                            <Button
                                title="تصدير ومشاركة"
                                onPress={handleConfirmExport}
                                variant="primary"
                                style={styles.modalButton}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    infoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primaryLight + '20',
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.xl,
        gap: spacing.md,
    },
    infoIcon: {
        fontSize: 32,
    },
    infoText: {
        flex: 1,
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        textAlign: 'right',
        lineHeight: 22,
    },
    section: {
        marginBottom: spacing.xl,
    },
    exportCards: {
        gap: spacing.lg,
        marginTop: spacing.md,
    },
    exportCard: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    exportCardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
        marginBottom: spacing.lg,
    },
    exportCardIcon: {
        fontSize: 40,
    },
    exportCardInfo: {
        flex: 1,
    },
    exportCardTitle: {
        fontSize: typography.fontSize.lg,
        color: colors.text,
        textAlign: 'right',
        marginBottom: spacing.xs,
    },
    exportCardSubtitle: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        textAlign: 'right',
        lineHeight: 20,
    },
    exportCardButton: {
        marginTop: spacing.sm,
    },
    tipsSection: {
        marginBottom: spacing.xxxl,
    },
    tipCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: spacing.md,
        borderRadius: borderRadius.base,
        marginBottom: spacing.sm,
        gap: spacing.sm,
    },
    tipIcon: {
        fontSize: 20,
    },
    tipText: {
        flex: 1,
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        textAlign: 'right',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        maxHeight: '70%',
        minHeight: 300,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    modalTitle: {
        fontSize: typography.fontSize.lg,
        color: colors.text,
    },
    modalClose: {
        fontSize: 24,
        color: colors.textSecondary,
    },
    modalBody: {
        padding: spacing.lg,
    },
    modalActions: {
        flexDirection: 'row',
        padding: spacing.lg,
        gap: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.divider,
    },
    modalButton: {
        flex: 1,
    },
});
