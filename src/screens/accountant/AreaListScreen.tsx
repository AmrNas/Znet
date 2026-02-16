/**
 * Accountant Area List Screen - Financial overview of areas
 */
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
    ListPageTemplate,
    LoadingSpinner,
    Text,
    StatusBadge,
} from '../../components';
import { getAccountantAreas } from '../../api/accountant';
import { Area } from '../../api/areas';
import { colors, spacing, typography } from '../../theme';
import { extractArrayData } from '../../utils/apiResponse';

export const AccountantAreaListScreen: React.FC = () => {
    const navigation = useNavigation();
    const [refreshing, setRefreshing] = useState(false);

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['accountant-areas'],
        queryFn: () => getAccountantAreas(1),
    });

    const areas = extractArrayData<Area>(data);

    const onRefresh = async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    };

    const renderArea = (item: Area) => {
        const isAssigned = !!item.assignedAgent;

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => (navigation as any).navigate('AreaDetails', { id: item._id })}
                activeOpacity={0.7}
            >
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <StatusBadge
                        label={isAssigned ? 'مخصص' : 'غير مخصص'}
                        color={isAssigned ? colors.success : colors.textSecondary}
                    />
                </View>

                <View style={styles.divider} />

                <View style={styles.detailsContainer}>
                    <View style={styles.detailRow}>
                        <Text style={styles.icon}>👤</Text>
                        <Text style={styles.detailText}>
                            {isAssigned ? `الوكيل: ${item.assignedAgent?.name}` : 'لا يوجد وكيل مخصص'}
                        </Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={styles.icon}>📅</Text>
                        <Text style={styles.detailText}>
                            {item.day ? `يوم التحصيل: ${item.day}` : 'لم يتم تحديد يوم التحصيل'}
                        </Text>
                    </View>

                    <View style={styles.hintContainer}>
                        <Text style={styles.hintText}>اضغط لعرض البيانات المالية والأبراج 📊</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ListPageTemplate
            title="المناطق"
            subtitle="نظرة مالية على المناطق"
            data={areas}
            renderItem={renderArea}
            onRefresh={onRefresh}
            refreshing={refreshing}
            emptyTitle="لا توجد مناطق"
            emptyMessage="لم يتم العثور على أي مناطق مسجلة"
            emptyIcon="📍"
        />
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.cardBackground,
        borderRadius: 12,
        marginBottom: 16,
        padding: 16,
        shadowColor: colors.shadows.sm,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontFamily: typography.fontFamily.bold,
        color: colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginBottom: 12,
    },
    detailsContainer: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    icon: {
        fontSize: 14,
    },
    detailText: {
        fontSize: 13,
        fontFamily: typography.fontFamily.medium,
        color: colors.textSecondary,
        textAlign: 'right',
    },
    hintContainer: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: colors.border + '50',
        alignItems: 'center',
    },
    hintText: {
        fontSize: 11,
        fontFamily: typography.fontFamily.regular,
        color: colors.primary,
    },
});
