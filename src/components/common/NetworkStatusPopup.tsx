
import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { Text } from './Text';
import { colors, spacing, borderRadius, typography } from '../../theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export const NetworkStatusPopup: React.FC = () => {
    const [isConnected, setIsConnected] = useState<boolean | null>(true);
    const [retryCount, setRetryCount] = useState(0);
    const [showPopup, setShowPopup] = useState(false);
    const [maxRetriesReached, setMaxRetriesReached] = useState(false);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
            // If valid state and not connected, allow popup
            // Note: isInternetReachable can be null initially.
            const hasInternet = state.isConnected && (state.isInternetReachable !== false);

            if (hasInternet) {
                setIsConnected(true);
                setShowPopup(false);
                setRetryCount(0);
                setMaxRetriesReached(false);
            } else if (state.isConnected === false) {
                // Only show if strictly disconnected
                setIsConnected(false);
                setShowPopup(true);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const handleRetry = useCallback(async () => {
        if (retryCount >= 5) {
            setMaxRetriesReached(true);
            return;
        }

        // Attempt to fetch fresh state
        const state = await NetInfo.fetch();
        const hasInternet = state.isConnected && (state.isInternetReachable !== false);

        if (hasInternet) {
            setIsConnected(true);
            setShowPopup(false);
            setRetryCount(0);
            setMaxRetriesReached(false);
        } else {
            setRetryCount((prev) => prev + 1);
        }
    }, [retryCount]);

    if (!showPopup) return null;

    return (
        <Modal
            transparent
            visible={showPopup}
            animationType="fade"
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>📡</Text>
                    </View>

                    <Text style={styles.title}>لا يوجد اتصال بالإنترنت</Text>

                    <Text style={styles.message}>
                        يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.
                        {'\n'}
                        قد يكون الاتصال ضعيفاً أو مقطوعاً.
                    </Text>

                    {!maxRetriesReached ? (
                        <TouchableOpacity
                            onPress={handleRetry}
                            activeOpacity={0.8}
                            style={styles.buttonWrapper}
                        >
                            <LinearGradient
                                colors={['#2995bc', '#1e7a9c']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.retryButton}
                            >
                                <Text style={styles.retryButtonText}>
                                    إعادة المحاولة ({5 - retryCount})
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.limitContainer}>
                            <Text style={styles.limitText}>
                                تجاوزت عدد المحاولات المسموح بها. يرجى التحقق من إعدادات الشبكة يدوياً.
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg,
    },
    container: {
        backgroundColor: colors.cardBackground,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 8,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    icon: {
        fontSize: 40,
    },
    title: {
        fontSize: 20,
        fontFamily: typography.fontFamily.bold,
        color: colors.text,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        fontFamily: typography.fontFamily.regular,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 24,
    },
    buttonWrapper: {
        width: '100%',
    },
    retryButton: {
        paddingVertical: spacing.md,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    retryButtonText: {
        color: colors.white,
        fontSize: 16,
        fontFamily: typography.fontFamily.bold,
    },
    limitContainer: {
        padding: spacing.md,
        backgroundColor: colors.error + '15',
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.error + '30',
    },
    limitText: {
        color: colors.error,
        fontSize: 14,
        fontFamily: typography.fontFamily.medium,
        textAlign: 'center',
    },
});
