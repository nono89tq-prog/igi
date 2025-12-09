import React, { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View, Image } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { Event } from '../context/EventsContext';
import { calculateTimeLeft, isEventPassed } from '../utils/dateUtils';
import { getCategoryById } from '../utils/categories';
import { ThemedText } from './ThemedText';
import { FlipClockCountdown } from './FlipCounter';

// Card background colors - softer, stylish palette
const CARD_BACKGROUNDS = [
    '#4A5D4A', // Muted sage green
    '#D4C5A9', // Warm beige/cream
    '#C97B63', // Warm coral
    '#7B8FA1', // Dusty blue
    '#A18276', // Muted mauve
    '#6B8E6B', // Forest green
    '#C4A87C', // Golden sand
    '#8B7355', // Warm brown
];

// Get contrasting text color based on background
const getTextColor = (bgColor: string) => {
    const hex = bgColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#1A1A1A' : '#FFFFFF';
};

// Get digit box background color
const getDigitBgColor = (textColor: string) => {
    return textColor === '#FFFFFF'
        ? 'rgba(255, 255, 255, 0.2)'
        : 'rgba(0, 0, 0, 0.12)';
};

interface CountdownCardProps {
    event: Event;
    onPress: () => void;
    index: number;
}

export const CountdownCard: React.FC<CountdownCardProps> = ({ event, onPress, index }) => {
    const { colors, theme } = useTheme();
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(event.date));
    const [isPassed, setIsPassed] = useState(isEventPassed(event.date));
    const [justCompleted, setJustCompleted] = useState(false);
    const wasPassedRef = React.useRef(isPassed);
    const category = getCategoryById(event.category);

    // Update countdown every second
    useEffect(() => {
        const updateCountdown = () => {
            const newTimeLeft = calculateTimeLeft(event.date);
            const newIsPassed = isEventPassed(event.date);

            setTimeLeft(newTimeLeft);
            setIsPassed(newIsPassed);

            // Detect when countdown just hit zero
            if (newIsPassed && !wasPassedRef.current) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setJustCompleted(true);
                setTimeout(() => setJustCompleted(false), 1000);
            }

            wasPassedRef.current = newIsPassed;
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, [event.date]);

    // Use custom color or get background based on index
    const cardBgColor = event.customColor || CARD_BACKGROUNDS[index % CARD_BACKGROUNDS.length];
    const textColor = getTextColor(cardBgColor);
    const secondaryTextColor = textColor === '#FFFFFF'
        ? 'rgba(255, 255, 255, 0.7)'
        : 'rgba(0, 0, 0, 0.6)';
    const digitBgColor = getDigitBgColor(textColor);
    const strikeColor = textColor === '#FFFFFF'
        ? 'rgba(255, 255, 255, 0.6)'
        : 'rgba(0, 0, 0, 0.4)';

    const handlePress = () => {
        Haptics.selectionAsync();
        onPress();
    };

    const getSubtitle = () => {
        if (isPassed) return '✓ Completed';
        const { days, hours, minutes } = timeLeft;
        if (days === 0 && hours === 0 && minutes === 0) return 'Happening now!';
        if (days > 0) return `${days} day${days > 1 ? 's' : ''} remaining`;
        if (hours > 0) return `${hours}h ${minutes}m remaining`;
        return `${minutes} minute${minutes > 1 ? 's' : ''} left`;
    };

    return (
        <TouchableOpacity
            style={[
                styles.card,
                { backgroundColor: cardBgColor },
                isPassed && styles.cardCompleted,
                justCompleted && styles.cardJustCompleted,
            ]}
            onPress={handlePress}
            activeOpacity={0.85}
        >
            {/* Content */}
            <View style={[styles.contentContainer, isPassed && { opacity: 0.7 }]}>
                <ThemedText style={[styles.categoryLabel, { color: secondaryTextColor }]}>
                    {category.emoji} {category.name}
                </ThemedText>

                <ThemedText
                    style={[
                        styles.title,
                        { color: textColor },
                        isPassed && styles.titleStrikethrough,
                    ]}
                    numberOfLines={2}
                >
                    {event.title}
                </ThemedText>

                <ThemedText style={[styles.subtitle, { color: secondaryTextColor }]}>
                    {getSubtitle()}
                </ThemedText>
            </View>

            {/* Flip Clock Countdown */}
            <View style={isPassed && { opacity: 0.5 }}>
                <FlipClockCountdown
                    days={timeLeft.days}
                    hours={timeLeft.hours}
                    minutes={timeLeft.minutes}
                    textColor={textColor}
                    bgColor={digitBgColor}
                    isPassed={isPassed}
                />
            </View>

            {/* Strikethrough Overlay */}
            {isPassed && (
                <View style={styles.strikethroughContainer} pointerEvents="none">
                    <View style={[styles.strikethroughLine, { backgroundColor: strikeColor }]} />
                    <View style={[styles.strikethroughLine2, { backgroundColor: strikeColor }]} />
                </View>
            )}

            {/* Event Image */}
            {event.image && (
                <View style={[styles.imageOverlay, isPassed && { opacity: 0.5 }]}>
                    <Image source={{ uri: event.image }} style={styles.eventImage} />
                </View>
            )}
        </TouchableOpacity>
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
        overflow: 'hidden',
    },
    cardCompleted: {
        opacity: 0.85,
    },
    cardJustCompleted: {
        borderWidth: 3,
        borderColor: '#FFD166',
        shadowColor: '#FFD166',
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    contentContainer: {
        flex: 1,
        paddingRight: 12,
    },
    categoryLabel: {
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 6,
        letterSpacing: 0.3,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4,
        letterSpacing: -0.3,
    },
    titleStrikethrough: {
        textDecorationLine: 'line-through',
        textDecorationStyle: 'solid',
    },
    subtitle: {
        fontSize: 13,
        fontWeight: '500',
    },
    strikethroughContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    strikethroughLine: {
        position: 'absolute',
        width: '120%',
        height: 3,
        borderRadius: 2,
        transform: [{ rotate: '-8deg' }],
    },
    strikethroughLine2: {
        position: 'absolute',
        width: '115%',
        height: 2,
        borderRadius: 1,
        transform: [{ rotate: '-6deg' }, { translateY: 4 }],
        opacity: 0.5,
    },
    imageOverlay: {
        position: 'absolute',
        top: 10,
        right: 10,
        borderRadius: 10,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    eventImage: {
        width: 36,
        height: 36,
    },
});
