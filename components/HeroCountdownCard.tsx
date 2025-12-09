import React from 'react';
import { StyleSheet, TouchableOpacity, View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { Event } from '../context/EventsContext';
import { calculateDaysLeft, formatShortDate, isEventPassed } from '../utils/dateUtils';
import { getCategoryById } from '../utils/categories';
import { ThemedText } from './ThemedText';

interface HeroCountdownCardProps {
    event: Event;
    onPress: () => void;
}

// Orange color for countdown
const COUNTDOWN_ORANGE = '#FF6B35';

export const HeroCountdownCard: React.FC<HeroCountdownCardProps> = ({ event, onPress }) => {
    const { colors, theme } = useTheme();
    const daysLeft = calculateDaysLeft(event.date);
    const isPassed = isEventPassed(event.date);
    const category = getCategoryById(event.category);

    const handlePress = () => {
        Haptics.selectionAsync();
        onPress();
    };

    return (
        <TouchableOpacity
            style={[styles.card, {
                borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                backgroundColor: theme === 'dark' ? '#1A1A1A' : '#F5F5F5'
            }]}
            onPress={handlePress}
            activeOpacity={0.9}
        >
            {event.image ? (
                <Image source={{ uri: event.image }} style={styles.bgImage} />
            ) : (
                <View style={[styles.bgPlaceholder, { backgroundColor: theme === 'dark' ? '#222' : '#EEE' }]} />
            )}

            <LinearGradient
                colors={theme === 'dark'
                    ? ['transparent', 'rgba(0,0,0,0.85)']
                    : ['transparent', 'rgba(255,255,255,0.9)']}
                style={styles.gradient}
            />

            <View style={styles.content}>
                <View style={styles.topRow}>
                    <View style={[styles.categoryBadge, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)' }]}>
                        <ThemedText style={[styles.categoryText, { color: colors.text }]}>
                            {category.emoji} {category.name}
                        </ThemedText>
                    </View>
                    <View style={[styles.pinBadge, { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
                        <Feather name="bookmark" size={12} color={colors.textSecondary} />
                        <ThemedText style={[styles.pinText, { color: colors.textSecondary }]}>Pinned</ThemedText>
                    </View>
                </View>

                <View style={styles.bottomRow}>
                    <View style={styles.info}>
                        <ThemedText style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                            {event.title}
                        </ThemedText>
                        <ThemedText style={[styles.date, { color: colors.textSecondary }]}>
                            {formatShortDate(event.date)}
                        </ThemedText>
                    </View>
                    <View style={styles.daysContainer}>
                        <ThemedText style={[styles.daysNumber, { color: COUNTDOWN_ORANGE }]}>
                            {isPassed ? '0' : daysLeft}
                        </ThemedText>
                        <ThemedText style={[styles.daysLabel, { color: colors.textSecondary }]}>
                            {isPassed ? 'Done' : 'days'}
                        </ThemedText>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        height: 160,
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
    },
    bgImage: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.6,
    },
    bgPlaceholder: {
        ...StyleSheet.absoluteFillObject,
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        flex: 1,
        padding: 16,
        justifyContent: 'space-between',
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    categoryBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#000',
    },
    pinBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    pinText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    info: {
        flex: 1,
        marginRight: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 2,
    },
    date: {
        fontSize: 13,
    },
    daysContainer: {
        alignItems: 'flex-end',
    },
    daysNumber: {
        fontSize: 36,
        fontWeight: '800',
        lineHeight: 38,
    },
    daysLabel: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
});
