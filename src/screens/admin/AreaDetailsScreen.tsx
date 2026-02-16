/**
 * Area Details Screen - Display comprehensive information about an area
 */
import React from 'react';
import { View, StyleSheet, ScrollView, FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import {
    ScreenContainer,
    LoadingSpinner,
    InfoCard,
    SectionHeader,
    Text,
    PageHeader,
    ActionButton,
    ListItemWithAction,
} from '../../components';
import { getAreaDetails } from '../../api/areas';
import { colors, spacing, typography } from '../../theme';
import { extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const AreaDetailsScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const areaId = (route.params as any)?.id;

    const { data, isLoading, error } = useQuery({
        queryKey: ['area-details', areaId],
        queryFn: () => getAreaDetails(areaId),
        enabled: !!areaId,
    });

    const areaDetails = extractObjectData<any>(data);

    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    if (error || !areaDetails?.area) {
        return (
            <ScreenContainer>
                <View style={styles.errorContainer}>
                    <Text variant="bold" style={styles.errorText}>
                        {error ? getErrorTitle(error) : 'خطأ'}
                    </Text>
                    <Text variant="regular" style={styles.errorMessage}>
                        {error ? getErrorMessage(error) : 'المنطقة غير موجودة'}
                    </Text>
                </View>
            </ScreenContainer>
        );
    }

    const { area, towers, statistics, financials } = areaDetails;

    const renderStatCard = (label: string, value: any, icon: string) => (
        <View style={styles.statBox}>
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );

    return (
        <ScreenContainer
            scrollable
            scrollViewProps={{
                contentContainerStyle: [
                    screenStyles.scrollContent,
                    { paddingTop: 0, paddingBottom: spacing.xxxl },
                ],
            }}
        >
            <PageHeader
                title="تفاصيل المنطقة"
                subtitle={area.name}
                rightAction={
                    <ActionButton
                        icon="✏️"
                        onPress={() => {
                            (navigation as any).navigate('EditArea', { id: areaId });
                        }}
                        variant="primary"
                        style={styles.editButton}
                    />
                }
                showBack
            />

            {areaDetails.isFallback && (
                <View style={styles.fallbackNotice}>
                    <Text style={styles.fallbackText}>
                        ⚠️ يتم عرض بيانات محدودة لأن هذه المنطقة غير مرتبطة بوكيل حالياً.
                    </Text>
                </View>
            )}

            {/* Basic Info */}
            <View style={screenStyles.section}>
                <SectionHeader title="المعلومات الأساسية" />
                <InfoCard
                    label="اسم المنطقة"
                    value={area.name}
                    icon="📍"
                />
                <InfoCard
                    label="الوكيل المسؤول"
                    value={area.assignedAgent?.name || 'غير مخصص'}
                    icon="👤"
                />
                <InfoCard
                    label="يوم التحصيل"
                    value={area.day ? `يوم ${area.day}` : 'غير محدد'}
                    icon="📅"
                />
            </View>

            {/* Statistics Grid */}
            <View style={screenStyles.section}>
                <SectionHeader title="الإحصائيات" />
                <View style={styles.statsGrid}>
                    {renderStatCard('الأبراج', statistics.towers, '🗼')}
                    {renderStatCard('الأقسام', statistics.sections, '📟')}
                    {renderStatCard('المشتركين', statistics.subscribers, '👥')}
                    {renderStatCard('مجانيين', statistics.freeSubscribers, '🎁')}
                </View>
            </View>

            {/* Financials Summary */}
            <View style={screenStyles.section}>
                <SectionHeader title="المخلص المالي" />
                <View style={styles.statsGrid}>
                    {renderStatCard('دفعات معلقة', statistics.activePayments, '💰')}
                    {renderStatCard('تسويات معلقة', statistics.pendingSettlements, '📝')}
                </View>
            </View>

            {/* Towers List */}
            <View style={[screenStyles.section, { marginBottom: spacing.xl }]}>
                <SectionHeader
                    title={`الأبراج (${towers?.length || 0})`}
                    action={
                        <TouchableOpacity onPress={() => (navigation as any).navigate('TowerList')}>
                            <Text style={{ color: colors.primary, fontFamily: typography.fontFamily.medium }}>عرض الكل</Text>
                        </TouchableOpacity>
                    }
                />
                {towers && towers.length > 0 ? (
                    towers.slice(0, 5).map((tower: any) => (
                        <ListItemWithAction
                            key={tower._id}
                            title={tower.name}
                            subtitle={`السعة: ${tower.capacity} | الأقسام: ${tower.sections?.length || 0}`}
                            icon="🗼"
                            onPress={() => (navigation as any).navigate('EditTower', { id: tower._id })}
                        />
                    ))
                ) : (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>لا توجد أبراج في هذه المنطقة</Text>
                    </View>
                )}
            </View>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    errorContainer: {
        ...screenStyles.errorContainer,
        marginTop: 100,
    },
    errorText: {
        ...screenStyles.errorText,
    },
    errorMessage: {
        ...screenStyles.errorMessage,
    },
    editButton: {
        minWidth: 44,
        paddingHorizontal: spacing.md,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
        marginTop: spacing.sm,
    },
    statBox: {
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        padding: spacing.md,
        width: '47%', // Roughly 2 columns
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.shadows.sm,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    statIcon: {
        fontSize: 24,
        marginBottom: spacing.xs,
    },
    statValue: {
        fontSize: 18,
        fontFamily: typography.fontFamily.bold,
        color: colors.primary,
    },
    statLabel: {
        fontSize: 12,
        fontFamily: typography.fontFamily.medium,
        color: colors.textSecondary,
        marginTop: 2,
    },
    emptyBox: {
        padding: spacing.xl,
        alignItems: 'center',
        backgroundColor: colors.cardBackground + '50',
        borderRadius: 12,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: colors.border,
    },
    emptyText: {
        color: colors.textSecondary,
        fontFamily: typography.fontFamily.regular,
    },
    fallbackNotice: {
        backgroundColor: colors.warning + '15',
        padding: spacing.md,
        borderRadius: 8,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.warning + '30',
    },
    fallbackText: {
        color: colors.warning,
        fontSize: 12,
        fontFamily: typography.fontFamily.medium,
        textAlign: 'center',
    },
});
