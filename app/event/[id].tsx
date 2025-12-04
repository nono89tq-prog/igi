import React, { useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MotiView, MotiText } from 'moti';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../../context/ThemeContext';
import { useEvents } from '../../context/EventsContext';
import { calculateDaysLeft, formatDate, isEventPassed, calculateTimeLeft } from '../../utils/dateUtils';
import { getCategoryById, getCategoryColor } from '../../utils/categories';
import { ThemedText } from '../../components/ThemedText';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Confetti } from '../../components/Confetti';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, theme } = useTheme();
  const { getEvent, deleteEvent } = useEvents();
  const router = useRouter();
  const viewShotRef = useRef<ViewShot>(null);
  const [sharing, setSharing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  const event = getEvent(id);

  useEffect(() => {
    if (!event) return;

    const isPassed = isEventPassed(event.date);
    const daysLeft = calculateDaysLeft(event.date);
    
    if (isPassed || daysLeft === 0) {
      setShowConfetti(true);
    }

    const updateTime = () => {
      if (event) {
        setTimeLeft(calculateTimeLeft(event.date));
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [event]);

  if (!event) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedText style={{ color: colors.text }}>Event not found</ThemedText>
      </View>
    );
  }

  const daysLeft = calculateDaysLeft(event.date);
  const isPassed = isEventPassed(event.date);
  const category = getCategoryById(event.category);
  const eventColor = getCategoryColor(event.category, event.customColor);

  const handleShare = async () => {
    setSharing(true);
    try {
      if (viewShotRef.current?.capture) {
        const uri = await viewShotRef.current.capture();
        const isAvailable = await Sharing.isAvailableAsync();
        
        if (isAvailable) {
          await Sharing.shareAsync(uri, {
            mimeType: 'image/png',
            dialogTitle: `Share ${event.title} Countdown`,
          });
        } else {
          Alert.alert('Sharing not available', 'Unable to share on this device.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share. Please try again.');
    } finally {
      setSharing(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEvent(event.id);
            router.back();
          },
        },
      ]
    );
  };

  const gradientColors = theme === 'dark'
    ? ['#0F0F0F', '#1A1A1A', '#0F0F0F']
    : ['#FAFAFA', '#FFFFFF', '#FAFAFA'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Confetti active={showConfetti} />
      
      <ViewShot ref={viewShotRef} style={styles.shareableContent}>
        <LinearGradient
          colors={gradientColors as [string, string, ...string[]]}
          style={styles.gradient}
        >
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 15 }}
            style={styles.content}
          >
            {event.image ? (
              <MotiView
                from={{ opacity: 0, translateY: -20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 500 }}
                style={styles.imageContainer}
              >
                <Image source={{ uri: event.image }} style={styles.eventImage} />
              </MotiView>
            ) : (
              <MotiView
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                style={[styles.emojiContainer, { backgroundColor: eventColor }]}
              >
                <ThemedText style={styles.categoryEmoji}>
                  {isPassed ? '🎉' : category.emoji}
                </ThemedText>
              </MotiView>
            )}

            <MotiView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 500, delay: 100 }}
            >
              <ThemedText style={[styles.eventTitle, { color: colors.text }]}>
                {event.title}
              </ThemedText>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 500, delay: 150 }}
              style={styles.categoryBadge}
            >
              <View style={[styles.categoryTag, { backgroundColor: eventColor + '30' }]}>
                <ThemedText style={styles.categoryTagEmoji}>{category.emoji}</ThemedText>
                <ThemedText style={[styles.categoryTagText, { color: eventColor }]}>
                  {category.name}
                </ThemedText>
                {event.recurrence !== 'none' && (
                  <ThemedText style={[styles.recurrenceTag, { color: colors.textSecondary }]}>
                    {' • '}{event.recurrence}
                  </ThemedText>
                )}
              </View>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 500, delay: 200 }}
            >
              <ThemedText style={[styles.eventDate, { color: colors.textSecondary }]}>
                {formatDate(event.date)}
              </ThemedText>
            </MotiView>

            <MotiView
              from={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', damping: 12, delay: 300 }}
              style={[
                styles.countdownContainer,
                { backgroundColor: isPassed ? colors.textSecondary : eventColor }
              ]}
            >
              <MotiText
                style={[styles.countdownNumber, { color: isPassed ? '#fff' : '#000' }]}
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                {isPassed ? '0' : daysLeft}
              </MotiText>
              <ThemedText style={[styles.countdownLabel, { color: isPassed ? '#fff' : '#000' }]}>
                {isPassed ? 'Event Complete!' : daysLeft === 1 ? 'Day Left' : 'Days Left'}
              </ThemedText>
            </MotiView>

            {!isPassed && daysLeft <= 1 && (
              <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: 500, delay: 400 }}
                style={styles.timeContainer}
              >
                <View style={styles.timeRow}>
                  <View style={[styles.timeBox, { backgroundColor: colors.card }]}>
                    <ThemedText style={[styles.timeValue, { color: colors.text }]}>
                      {String(timeLeft.hours).padStart(2, '0')}
                    </ThemedText>
                    <ThemedText style={[styles.timeLabel, { color: colors.textSecondary }]}>
                      hrs
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.timeSeparator, { color: eventColor }]}>:</ThemedText>
                  <View style={[styles.timeBox, { backgroundColor: colors.card }]}>
                    <ThemedText style={[styles.timeValue, { color: colors.text }]}>
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </ThemedText>
                    <ThemedText style={[styles.timeLabel, { color: colors.textSecondary }]}>
                      min
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.timeSeparator, { color: eventColor }]}>:</ThemedText>
                  <View style={[styles.timeBox, { backgroundColor: colors.card }]}>
                    <ThemedText style={[styles.timeValue, { color: colors.text }]}>
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </ThemedText>
                    <ThemedText style={[styles.timeLabel, { color: colors.textSecondary }]}>
                      sec
                    </ThemedText>
                  </View>
                </View>
              </MotiView>
            )}

            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ type: 'timing', duration: 500, delay: 500 }}
              style={styles.appBranding}
            >
              <ThemedText style={[styles.brandingText, { color: colors.textSecondary }]}>
                Aesthetic Countdown
              </ThemedText>
            </MotiView>
          </MotiView>
        </LinearGradient>
      </ViewShot>

      <TouchableOpacity
        style={[styles.backButton, { backgroundColor: colors.card }]}
        onPress={() => router.back()}
      >
        <Feather name="x" size={22} color={colors.text} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.deleteButton, { backgroundColor: colors.card }]}
        onPress={handleDelete}
      >
        <Feather name="trash-2" size={20} color="#EF4444" />
      </TouchableOpacity>

      <MotiView
        from={{ opacity: 0, translateY: 30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500, delay: 600 }}
        style={styles.bottomActions}
      >
        <PrimaryButton
          title={sharing ? 'Sharing...' : 'Share Countdown'}
          onPress={handleShare}
          loading={sharing}
          style={[styles.shareButton, { backgroundColor: eventColor }]}
        />
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  shareableContent: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    width: '100%',
  },
  imageContainer: {
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  eventImage: {
    width: 120,
    height: 120,
    borderRadius: 30,
  },
  emojiContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  categoryEmoji: {
    fontSize: 48,
  },
  eventTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    marginBottom: 8,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryTagEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  categoryTagText: {
    fontSize: 14,
    fontWeight: '600',
  },
  recurrenceTag: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  eventDate: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  countdownContainer: {
    borderRadius: 32,
    paddingHorizontal: 48,
    paddingVertical: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  countdownNumber: {
    fontSize: 80,
    fontWeight: '800',
    lineHeight: 88,
  },
  countdownLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  timeContainer: {
    marginTop: 24,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeBox: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 60,
  },
  timeValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  timeSeparator: {
    fontSize: 28,
    fontWeight: '700',
  },
  appBranding: {
    marginTop: 32,
  },
  brandingText: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 1,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  deleteButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomActions: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 30,
    left: 24,
    right: 24,
  },
  shareButton: {
    width: '100%',
  },
});
