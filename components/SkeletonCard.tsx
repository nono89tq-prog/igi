import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const SkeletonCard = () => {
    const { colors, theme } = useTheme();
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const shimmer = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnim, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        shimmer.start();
        return () => shimmer.stop();
    }, []);

    const shimmerOpacity = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    const bgColor = theme === 'dark' ? '#2A2A2A' : '#E0E0E0';
    const shimmerColor = theme === 'dark' ? '#3A3A3A' : '#F0F0F0';

    return (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
            {/* Left - Category emoji skeleton */}
            <Animated.View
                style={[
                    styles.categoryBadge,
                    { backgroundColor: bgColor, opacity: shimmerOpacity }
                ]}
            />

            {/* Middle - Content */}
            <View style={styles.content}>
                <Animated.View
                    style={[
                        styles.categoryLine,
                        { backgroundColor: bgColor, opacity: shimmerOpacity }
                    ]}
                />
                <Animated.View
                    style={[
                        styles.titleLine,
                        { backgroundColor: bgColor, opacity: shimmerOpacity }
                    ]}
                />
                <Animated.View
                    style={[
                        styles.subtitleLine,
                        { backgroundColor: bgColor, opacity: shimmerOpacity }
                    ]}
                />
            </View>

            {/* Right - Countdown boxes */}
            <View style={styles.countdownArea}>
                <View style={styles.countdownRow}>
                    <Animated.View
                        style={[
                            styles.digitBox,
                            { backgroundColor: bgColor, opacity: shimmerOpacity }
                        ]}
                    />
                    <Animated.View
                        style={[
                            styles.digitBox,
                            { backgroundColor: bgColor, opacity: shimmerOpacity }
                        ]}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 18,
        paddingHorizontal: 20,
        borderRadius: 20,
        minHeight: 100,
    },
    categoryBadge: {
        width: 80,
        height: 20,
        borderRadius: 10,
        position: 'absolute',
        top: 18,
        left: 20,
    },
    content: {
        flex: 1,
        paddingRight: 12,
        paddingTop: 24,
    },
    categoryLine: {
        width: 80,
        height: 12,
        borderRadius: 6,
        marginBottom: 8,
    },
    titleLine: {
        width: '70%',
        height: 18,
        borderRadius: 9,
        marginBottom: 6,
    },
    subtitleLine: {
        width: '50%',
        height: 13,
        borderRadius: 6,
    },
    countdownArea: {
        alignItems: 'center',
    },
    countdownRow: {
        flexDirection: 'row',
        gap: 4,
    },
    digitBox: {
        width: 28,
        height: 32,
        borderRadius: 8,
    },
});
