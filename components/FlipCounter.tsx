import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSequence,
    Easing,
    interpolate,
    runOnJS,
} from 'react-native-reanimated';

interface FlipDigitBoxProps {
    digit: string;
    textColor: string;
    bgColor: string;
}

// Single flip digit box component
const FlipDigitBox: React.FC<FlipDigitBoxProps> = ({ digit, textColor, bgColor }) => {
    const translateY = useSharedValue(0);
    const rotateX = useSharedValue(0);
    const previousDigit = useRef(digit);
    const [displayDigit, setDisplayDigit] = useState(digit);

    useEffect(() => {
        if (previousDigit.current !== digit) {
            // Flip animation
            rotateX.value = withSequence(
                withTiming(-90, { duration: 150, easing: Easing.in(Easing.ease) }),
                withTiming(0, { duration: 0 }),
                withTiming(0, { duration: 150, easing: Easing.out(Easing.bounce) })
            );

            translateY.value = withSequence(
                withTiming(-12, { duration: 150, easing: Easing.out(Easing.ease) }),
                withTiming(8, { duration: 0 }),
                withTiming(0, { duration: 150, easing: Easing.out(Easing.bounce) })
            );

            // Update display digit after half the animation
            setTimeout(() => {
                setDisplayDigit(digit);
            }, 150);

            previousDigit.current = digit;
        }
    }, [digit]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { perspective: 500 },
            { rotateX: `${rotateX.value}deg` },
        ],
    }));

    return (
        <View style={[styles.digitBox, { backgroundColor: bgColor }]}>
            <Animated.Text style={[styles.digitText, { color: textColor }, animatedStyle]}>
                {displayDigit}
            </Animated.Text>
        </View>
    );
};

interface FlipClockCountdownProps {
    days: number;
    hours: number;
    minutes: number;
    textColor: string;
    bgColor: string;
    isPassed?: boolean;
}

export const FlipClockCountdown: React.FC<FlipClockCountdownProps> = ({
    days,
    hours,
    minutes,
    textColor,
    bgColor,
    isPassed = false,
}) => {
    if (isPassed) {
        return (
            <View style={styles.container}>
                <View style={[styles.doneBox, { backgroundColor: bgColor }]}>
                    <Animated.Text style={[styles.doneText, { color: textColor }]}>
                        ✓
                    </Animated.Text>
                </View>
            </View>
        );
    }

    // Format values with leading zeros
    const daysStr = days.toString().padStart(2, '0');
    const hoursStr = hours.toString().padStart(2, '0');
    const minutesStr = minutes.toString().padStart(2, '0');

    // Decide what to show based on time remaining
    if (days > 0) {
        // Show days and hours: DD:HH
        return (
            <View style={styles.container}>
                <View style={styles.unitGroup}>
                    <FlipDigitBox digit={daysStr[0]} textColor={textColor} bgColor={bgColor} />
                    <FlipDigitBox digit={daysStr[1]} textColor={textColor} bgColor={bgColor} />
                    <Animated.Text style={[styles.unitLabel, { color: textColor }]}>d</Animated.Text>
                </View>
                <Animated.Text style={[styles.separator, { color: textColor }]}>:</Animated.Text>
                <View style={styles.unitGroup}>
                    <FlipDigitBox digit={hoursStr[0]} textColor={textColor} bgColor={bgColor} />
                    <FlipDigitBox digit={hoursStr[1]} textColor={textColor} bgColor={bgColor} />
                    <Animated.Text style={[styles.unitLabel, { color: textColor }]}>h</Animated.Text>
                </View>
            </View>
        );
    } else {
        // Show hours and minutes: HH:MM
        return (
            <View style={styles.container}>
                <View style={styles.unitGroup}>
                    <FlipDigitBox digit={hoursStr[0]} textColor={textColor} bgColor={bgColor} />
                    <FlipDigitBox digit={hoursStr[1]} textColor={textColor} bgColor={bgColor} />
                    <Animated.Text style={[styles.unitLabel, { color: textColor }]}>h</Animated.Text>
                </View>
                <Animated.Text style={[styles.separator, { color: textColor }]}>:</Animated.Text>
                <View style={styles.unitGroup}>
                    <FlipDigitBox digit={minutesStr[0]} textColor={textColor} bgColor={bgColor} />
                    <FlipDigitBox digit={minutesStr[1]} textColor={textColor} bgColor={bgColor} />
                    <Animated.Text style={[styles.unitLabel, { color: textColor }]}>m</Animated.Text>
                </View>
            </View>
        );
    }
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    unitGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    digitBox: {
        width: 28,
        height: 36,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 1,
        // Subtle shadow for 3D effect
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        elevation: 3,
    },
    digitText: {
        fontSize: 20,
        fontWeight: '800',
        fontVariant: ['tabular-nums'],
    },
    separator: {
        fontSize: 20,
        fontWeight: '700',
        marginHorizontal: 4,
        opacity: 0.7,
    },
    unitLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 2,
        opacity: 0.7,
    },
    doneBox: {
        width: 60,
        height: 36,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    doneText: {
        fontSize: 24,
        fontWeight: '700',
    },
});
