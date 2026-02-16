/**
 * Accountant Area Details Screen - Financial details and settlements for an area
 */
import React from 'react';
import { View, StyleSheet, ScrollView, FlatList, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRoute } from '@react-navigation/native';
import {
    ScreenContainer,
    LoadingSpinner,
    StatCard,
    InfoCard,
    SectionHeader,
    Text,
    PageHeader,
    ListItemWithAction,
    Button,
} from '../../components';
import { getAccountantSettlementByArea, markAccountantSettlement, receivePaymentFromAgent } from '../../api/accountant';
import { colors, spacing, typography } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';
import { useAuthStore } from '../../store/authStore';
import { Accountant } from '../../api/admin';

export const AccountantAreaDetailsScreen: React.FC = () => {
    const route = useRoute();
    const areaId = (route.params as any)?.id;
    const queryClient = useQueryClient();
    const { user } = useAuthStore();

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['accountant-area-settlement', areaId],
        queryFn: () => getAccountantSettlementByArea(areaId),
        enabled: !!areaId,
    });

    const markMutation = useMutation({
        mutationFn: markAccountantSettlement,
        onSuccess: () => {
            refetch();
            queryClient.invalidateQueries({ queryKey: ['accountant-area-settlement', areaId] });
            queryClient.invalidateQueries({ queryKey: ['accountant-settlements'] });
            Alert.alert('نجح', 'تم تصفير حساب الوكيل بنجاح');
        },
        onError: (error: any) => {
            Alert.alert(getErrorTitle(error), getErrorMessage(error));
        },
    });

    const receiveMutation = useMutation({
        mutationFn: receivePaymentFromAgent,
        onSuccess: () => {
            refetch();
            queryClient.invalidateQueries({ queryKey: ['accountant-area-settlement', areaId] });
            queryClient.invalidateQueries({ queryKey: ['accountant-settlements'] });
            Alert.alert('نجح', 'تم استلام المدفوعات من الوكيل بنجاح');
        },
        onError: (error: any) => {
            Alert.alert(getErrorTitle(error), getErrorMessage(error));
        },
    });

    // Fallback area info from cache
    const cachedAreasData = queryClient.getQueryData<any>(['accountant-areas']);
    const cachedAreas = Array.isArray(cachedAreasData?.data) ? cachedAreasData.data :
        (Array.isArray(cachedAreasData?.data?.data) ? cachedAreasData.data.data : []);
    const fallbackArea = cachedAreas.find((a: any) => a._id === areaId);

    // Permission check
    const accountantUser = user?.role === 'accountant' ? (user as any) : null;
    const canMakeReset = accountantUser && (
        accountantUser.canMakeReset === true ||
        (accountantUser as Accountant)?.canMakeReset === true
    );

    // 1. Determine if the response is "wrapped" or "direct"
    // Standard wrapper: { success, data, message }
    // Direct response: { _id, agent, ... } OR [ ... ]
    const isWrapped = data && 'success' in data && 'data' in data;
    const rawPayload = isWrapped ? data.data : data;

    // 2. Map payload to structural variables
    let areaInfo = null;
    let settlementsList = [];
    let financialTotals = {
        totalCollected: 0,
        totalNet: 0,
        totalCommission: 0,
        totalPending: 0
    };

    if (rawPayload) {
        if (Array.isArray(rawPayload)) {
            // Format A: Direct array of settlements
            settlementsList = rawPayload;
        } else if (rawPayload.area || rawPayload.settlements || rawPayload.totals) {
            // Format B: Summary object { area, settlements, totals }
            areaInfo = rawPayload.area;
            settlementsList = rawPayload.settlements || [];
            financialTotals = rawPayload.totals || financialTotals;
        } else if (rawPayload._id && (rawPayload.agent || rawPayload.totalCollected !== undefined)) {
            // Format C: Single settlement object (as seen in logs)
            settlementsList = [rawPayload];
            financialTotals = {
                totalCollected: rawPayload.totalCollected || 0,
                totalNet: rawPayload.netToCompany || 0,
                totalCommission: rawPayload.commissionAmount || 0,
                totalPending: rawPayload.paymentReceived ? 0 : (rawPayload.netToCompany || 0)
            };
        }
    }

    const displayArea = areaInfo || fallbackArea;

    // Early returns after hooks
    if (isLoading) {
        return <LoadingSpinner fullScreen />;
    }

    if (error) {
        return (
            <ScreenContainer>
                <View style={styles.errorContainer}>
                    <Text variant="bold" style={styles.errorText}>
                        {getErrorTitle(error)}
                    </Text>
                    <Text variant="regular" style={styles.errorMessage}>
                        {getErrorMessage(error)}
                    </Text>
                </View>
            </ScreenContainer>
        );
    }

    const handleMarkSettlement = (agentId: string) => {
        Alert.alert(
            'تأكيد',
            'هل أنت متأكد من تصفير حساب الوكيل؟',
            [
                { text: 'إلغاء', style: 'cancel' },
                { text: 'تأكيد', onPress: () => markMutation.mutate(agentId) },
            ]
        );
    };

    const handleReceivePayment = (agentId: string) => {
        Alert.alert(
            'تأكيد',
            'هل أنت متأكد من استلام المدفوعات من الوكيل؟',
            [
                { text: 'إلغاء', style: 'cancel' },
                { text: 'تأكيد', onPress: () => receiveMutation.mutate(agentId) },
            ]
        );
    };

    const renderSettlement = ({ item }: { item: any }) => (
        <ListItemWithAction
            title={item.agent?.name || 'وكيل غير معروف'}
            subtitle={`التاريخ: ${formatDate(item.createdAt)}`}
            icon="📄"
            rightComponent={
                <Text style={styles.settlementAmount}>
                    {formatCurrency(item.netToCompany || 0, 'USD', true).replace('USD', '$')}
                </Text>
            }
            status={{
                label: item.paymentReceived ? 'مستلم' : 'معلق',
                color: item.paymentReceived ? colors.success : colors.warning,
            }}
        />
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
                title="التفاصيل المالية"
                subtitle={displayArea?.name || 'المنطقة'}
                showBack
            />

            {/* Financial Summary Grid */}
            <View style={styles.statsGrid}>
                <StatCard
                    icon="💰"
                    title="إجمالي المحصل"
                    value={formatCurrency(financialTotals.totalCollected, 'USD', true)}
                    currencySymbol="$"
                    variant="default"
                    style={styles.statCard}
                    index={0}
                    layout="horizontal"
                    flat
                />
                <StatCard
                    icon="🏢"
                    title="صافي الشركة"
                    value={formatCurrency(financialTotals.totalNet, 'USD', true)}
                    currencySymbol="$"
                    variant="success"
                    style={styles.statCard}
                    index={1}
                    layout="horizontal"
                    flat
                />
                <StatCard
                    icon="⏳"
                    title="مبالغ معلقة"
                    value={formatCurrency(financialTotals.totalPending, 'USD', true)}
                    currencySymbol="$"
                    variant="warning"
                    style={styles.statCard}
                    index={2}
                    layout="horizontal"
                    flat
                />
            </View>

            {/* Basic Area Info */}
            <View style={screenStyles.section}>
                <SectionHeader title="معلومات المنطقة" />
                <InfoCard
                    label="الاسم"
                    value={displayArea?.name || '---'}
                    icon="📍"
                />
                <InfoCard
                    label="الوكيل الحالي"
                    value={displayArea?.assignedAgent?.name || 'غير مخصص'}
                    icon="👤"
                />
                <InfoCard
                    label="يوم التحصيل"
                    value={displayArea?.day ? `يوم ${displayArea.day}` : 'غير محدد'}
                    icon="📅"
                />
            </View>

            {/* Financial Actions */}
            {canMakeReset && displayArea?.assignedAgent && (
                <View style={screenStyles.section}>
                    <SectionHeader title="إجراءات مالية" />
                    <View style={styles.actionRow}>
                        <Button
                            title="تصفير الحساب"
                            onPress={() => handleMarkSettlement(displayArea.assignedAgent._id)}
                            variant="secondary"
                            loading={markMutation.isPending}
                            style={styles.actionButton}
                        />
                        <Button
                            title="استلام مدفوعات"
                            onPress={() => handleReceivePayment(displayArea.assignedAgent._id)}
                            variant="success"
                            loading={receiveMutation.isPending}
                            style={styles.actionButton}
                        />
                    </View>
                </View>
            )}

            {/* Recent Settlements */}
            <View style={screenStyles.section}>
                <SectionHeader title="التسويات الحالية/الأخيرة" />
                {settlementsList && settlementsList.length > 0 ? (
                    <FlatList
                        data={settlementsList}
                        renderItem={renderSettlement}
                        keyExtractor={(item) => item._id || Math.random().toString()}
                        scrollEnabled={false}
                        ItemSeparatorComponent={() => <View style={screenStyles.separator} />}
                    />
                ) : (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>لا توجد تسويات لهذه المنطقة</Text>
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
    statsGrid: {
        gap: 5,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
    },
    statCard: {
        width: '100%',
        height: 80,
    },
    settlementAmount: {
        fontSize: 14,
        fontFamily: typography.fontFamily.bold,
        color: colors.success,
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
    actionRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    actionButton: {
        flex: 1,
    },
});
