/**
 * System Settings Screen - Manage system exchange rate and messages
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    ScreenContainer,
    PageHeader,
    SectionHeader,
    Input,
    Button,
    LoadingSpinner,
} from '../../components';
import { getSettings, updateSystemMessage, Settings } from '../../api/settings';
import { spacing, colors, typography } from '../../theme';
import { extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle, isValidationError } from '../../utils/errorHandler';
import { Text } from '../../components';
import { screenStyles } from '../../styles/screenStyles';

export const SystemSettingsScreen: React.FC = () => {
    const queryClient = useQueryClient();
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Fetch current settings
    const { data, isLoading } = useQuery({
        queryKey: ['settings'],
        queryFn: () => getSettings(),
    });

    // Sync state when data is loaded
    useEffect(() => {
        const settingsData = extractObjectData<Settings>(data);
        if (settingsData && settingsData.message) {
            setMessage(settingsData.message);
        }
    }, [data]);

    // Mutation for system message
    const updateMessageMutation = useMutation({
        mutationFn: (msg: string) => updateSystemMessage(msg),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings'] });
            Alert.alert('نجح', 'تم تحديث رسالة النظام بنجاح');
        },
        onError: (error: any) => {
            const errorMessage = getErrorMessage(error);
            Alert.alert(getErrorTitle(error), errorMessage);
        },
    });

    const handleUpdateMessage = () => {
        if (!message.trim()) {
            setErrors({ message: 'يرجى إدخال نص الرسالة' });
            return;
        }
        setErrors({});
        updateMessageMutation.mutate(message);
    };

    if (isLoading && !data) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <ScreenContainer
            scrollable
            keyboardAvoiding
            scrollViewProps={{
                contentContainerStyle: styles.scrollContent,
            }}
        >
            <PageHeader
                title="الرسائل التلقائية"
                subtitle="تعديل نص الرسالة التي تُرسل للمشتركين عند التجديد"
            />

            {/* System Message Section */}
            <View style={styles.section}>
                <SectionHeader title="رسالة اشتراك النظام" />

                <View style={styles.tipContainer}>
                    <Text style={styles.tipText}>
                        💡 <Text style={styles.boldText}>تنبيه:</Text> استخدم الحرف <Text style={styles.boldText}>X</Text> كرمز لاسم المشترك. سيقوم النظام باستبداله تلقائياً عند الإرسال.
                    </Text>
                </View>

                <Input
                    label="نص الرسالة التلقائية"
                    value={message}
                    onChangeText={(text) => {
                        setMessage(text);
                        if (errors.message) setErrors({ ...errors, message: '' });
                    }}
                    placeholder="مرحباً X، تم تجديد اشتراكك بنجاح..."
                    multiline
                    numberOfLines={6}
                    error={errors.message}
                    style={styles.messageInput}
                />

                <Button
                    title="حفظ الرسالة"
                    onPress={handleUpdateMessage}
                    variant="primary"
                    loading={updateMessageMutation.isPending}
                    style={styles.actionButton}
                />
            </View>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        padding: spacing.base,
        paddingBottom: spacing.xxxl,
    },
    section: {
        ...screenStyles.section,
        backgroundColor: colors.white,
        padding: spacing.md,
        borderRadius: 12,
        marginBottom: spacing.lg,
        // Add subtle shadow
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    actionButton: {
        marginTop: spacing.md,
    },
    messageInput: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    tipContainer: {
        backgroundColor: '#fff4e5', // Warmer, clearer background (Peach-like)
        padding: spacing.sm,
        borderRadius: 8,
        marginBottom: spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
    },
    tipText: {
        fontSize: typography.fontSize.xs,
        color: colors.black, // Changed from colors.info to black
        lineHeight: 18,
    },
    boldText: {
        fontWeight: 'bold',
        color: colors.black, // Bold text also black
    },
});
