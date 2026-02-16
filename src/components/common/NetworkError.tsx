/**
 * Network Error Component - Beautiful offline/error state with retry
 */
import React, { useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    Animated,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors, spacing, borderRadius, typography } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface NetworkErrorProps {
    onRetry: () => void;
    title?: string;
    message?: string;
    isLoading?: boolean;
}

export const NetworkError: React.FC<NetworkErrorProps> = ({
    onRetry,
    title = 'لا يوجد اتصال بالإنترنت',
    message = 'يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى',
    isLoading = false,
}) => {
    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const iconBounce = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Entry animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 6,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();

        // Bounce animation for icon
        const bounceLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(iconBounce, {
                    toValue: -10,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(iconBounce, {
                    toValue: 0,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        bounceLoop.start();

        return () => bounceLoop.stop();
    }, []);

    // Pulse animation when loading
    useEffect(() => {
        if (isLoading) {
            const pulseLoop = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                ])
            );
            pulseLoop.start();
            return () => pulseLoop.stop();
        }
    }, [isLoading]);

    return (
        <View style={styles.container}>
            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
                {/* Icon Container */}
                <Animated.View
                    style={[
                        styles.iconContainer,
                        { transform: [{ translateY: iconBounce }] },
                    ]}
                >
                    <LinearGradient
                        colors={['#667eea', '#764ba2']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconGradient}
                    >
                        <Text style={styles.icon}>📡</Text>
                    </LinearGradient>

                    {/* Signal waves */}
                    <View style={styles.waveContainer}>
                        <View style={[styles.wave, styles.wave1]} />
                        <View style={[styles.wave, styles.wave2]} />
                        <View style={[styles.wave, styles.wave3]} />
                    </View>
                </Animated.View>

                {/* Title */}
                <Text variant="bold" style={styles.title}>
                    {title}
                </Text>

                {/* Message */}
                <Text variant="regular" style={styles.message}>
                    {message}
                </Text>

                {/* Retry Button */}
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <TouchableOpacity
                        onPress={onRetry}
                        activeOpacity={0.8}
                        disabled={isLoading}
                    >
                        <LinearGradient
                            colors={isLoading ? ['#a0aec0', '#718096'] : ['#2995bc', '#1e7a9c']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.retryButton}
                        >
                            <Text style={styles.retryButtonIcon}>
                                {isLoading ? '⏳' : '🔄'}
                            </Text>
                            <Text style={styles.retryButtonText}>
                                {isLoading ? 'جاري إعادة المحاولة...' : 'إعادة المحاولة'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>

                {/* Tips */}
                <View style={styles.tipsContainer}>
                    <Text variant="medium" style={styles.tipsTitle}>
                        نصائح:
                    </Text>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipBullet}>•</Text>
                        <Text variant="regular" style={styles.tipText}>
                            تحقق من اتصال Wi-Fi أو البيانات
                        </Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipBullet}>•</Text>
                        <Text variant="regular" style={styles.tipText}>
                            حاول الاقتراب من الراوتر
                        </Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipBullet}>•</Text>
                        <Text variant="regular" style={styles.tipText}>
                            أعد تشغيل الجهاز
                        </Text>
                    </View>
                </View>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: spacing.xl,
    },
    content: {
        alignItems: 'center',
        maxWidth: SCREEN_WIDTH * 0.85,
    },
    iconContainer: {
        marginBottom: spacing.xl,
        position: 'relative',
    },
    iconGradient: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 10,
    },
    icon: {
        fontSize: 50,
    },
    waveContainer: {
        position: 'absolute',
        top: -20,
        right: -20,
    },
    wave: {
        position: 'absolute',
        borderWidth: 2,
        borderColor: '#667eea',
        borderRadius: 50,
        opacity: 0.3,
    },
    wave1: {
        width: 30,
        height: 30,
        top: 0,
        right: 0,
    },
    wave2: {
        width: 45,
        height: 45,
        top: -8,
        right: -8,
        opacity: 0.2,
    },
    wave3: {
        width: 60,
        height: 60,
        top: -16,
        right: -16,
        opacity: 0.1,
    },
    title: {
        fontSize: 22,
        color: colors.text,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    message: {
        fontSize: 15,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: 24,
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: borderRadius.full,
        gap: spacing.sm,
        shadowColor: '#2995bc',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    retryButtonIcon: {
        fontSize: 18,
    },
    retryButtonText: {
        color: colors.white,
        fontSize: 16,
        fontFamily: typography.fontFamily.bold,
    },
    tipsContainer: {
        marginTop: spacing.xxl,
        backgroundColor: colors.cardBackground,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
    },
    tipsTitle: {
        fontSize: 14,
        color: colors.text,
        marginBottom: spacing.sm,
        textAlign: 'right',
    },
    tipItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xs,
        justifyContent: 'flex-end',
    },
    tipBullet: {
        color: colors.secondary,
        fontSize: 16,
        marginLeft: spacing.sm,
    },
    tipText: {
        fontSize: 13,
        color: colors.textSecondary,
        textAlign: 'right',
    },
});
