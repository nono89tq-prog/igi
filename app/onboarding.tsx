import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
    Image,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useOnboarding } from '../context/OnboardingContext';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface SlideData {
    id: string;
    title: string;
    subtitle: string;
    image: any;
}

const slides: SlideData[] = [
    {
        id: '1',
        title: 'Track Your\nEvents',
        subtitle: 'Keep all your important dates and countdowns in one beautiful place. Never miss a moment that matters.',
        image: require('../assets/images/onboarding/banana_welcome.png'),
    },
    {
        id: '2',
        title: 'Never Miss\na Moment',
        subtitle: 'Get reminders, see beautiful countdown widgets, and organize events by categories.',
        image: require('../assets/images/onboarding/banana_features.png'),
    },
    {
        id: '3',
        title: "Let's Go!",
        subtitle: 'Start creating your first countdown and make every moment count. Your journey begins now.',
        image: require('../assets/images/onboarding/banana_celebrate.png'),
    },
];

export default function OnboardingScreen() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const { completeOnboarding } = useOnboarding();

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        } else {
            completeOnboarding();
        }
    };

    const handleSkip = () => {
        completeOnboarding();
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index || 0);
        }
    }).current;

    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

    const renderSlide = ({ item, index }: { item: SlideData; index: number }) => (
        <View style={styles.slide}>
            <View style={styles.imageContainer}>
                <Animated.View entering={FadeIn.delay(200).duration(600)}>
                    <Image source={item.image} style={styles.image} resizeMode="contain" />
                </Animated.View>
            </View>

            <View style={styles.contentContainer}>
                <Animated.Text
                    entering={FadeInUp.delay(300).duration(500)}
                    style={styles.title}
                >
                    {item.title}
                </Animated.Text>
                <Animated.Text
                    entering={FadeInUp.delay(400).duration(500)}
                    style={styles.subtitle}
                >
                    {item.subtitle}
                </Animated.Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <LinearGradient
                colors={['#FF6B35', '#F7931E', '#FFB347']}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.pageIndicator}>
                    {currentIndex + 1}/{slides.length}
                </Text>
                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
            </View>

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={slides}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                bounces={false}
            />

            {/* Footer */}
            <View style={styles.footer}>
                {/* Dots */}
                <View style={styles.dotsContainer}>
                    {slides.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                currentIndex === index ? styles.dotActive : styles.dotInactive,
                            ]}
                        />
                    ))}
                </View>

                {/* Next Button */}
                <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
                    <Text style={styles.nextButtonText}>
                        {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
                    </Text>
                    <Text style={styles.nextArrow}>→</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 16,
    },
    pageIndicator: {
        fontSize: 14,
        fontWeight: '600',
        color: 'rgba(0, 0, 0, 0.6)',
    },
    skipButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    skipText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'rgba(0, 0, 0, 0.7)',
    },
    slide: {
        width,
        flex: 1,
    },
    imageContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    image: {
        width: width * 0.75,
        height: width * 0.75,
    },
    contentContainer: {
        paddingHorizontal: 32,
        paddingBottom: 20,
    },
    title: {
        fontSize: 36,
        fontWeight: '800',
        color: '#000000',
        marginBottom: 16,
        lineHeight: 44,
    },
    subtitle: {
        fontSize: 16,
        lineHeight: 24,
        color: 'rgba(0, 0, 0, 0.7)',
        fontWeight: '400',
    },
    footer: {
        paddingHorizontal: 24,
        paddingBottom: 50,
        gap: 24,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotActive: {
        backgroundColor: '#000000',
        width: 24,
    },
    dotInactive: {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#000000',
        paddingVertical: 18,
        borderRadius: 16,
        gap: 8,
    },
    nextButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    nextArrow: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});
