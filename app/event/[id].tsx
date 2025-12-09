import React, { useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useEvents } from '../../context/EventsContext';
import { calculateDaysLeft, formatDate, isEventPassed, calculateTimeLeft } from '../../utils/dateUtils';
import { getCategoryById } from '../../utils/categories';
import { ThemedText } from '../../components/ThemedText';
import { Confetti } from '../../components/Confetti';

const { width } = Dimensions.get('window');

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, theme } = useTheme();
  const { getEvent, deleteEvent, updateEvent } = useEvents();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const viewShotRef = useRef<ViewShot>(null);
  const [sharing, setSharing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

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

  const handlePin = async () => {
    if (event) {
      await updateEvent(event.id, { isPinned: !event.isPinned });
    }
  };

  const handleEdit = () => {
    router.push(`/(tabs)/add?id=${event.id}`);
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

  // Calculate progress percentage
  const getProgress = () => {
    const created = new Date(event.createdAt).getTime();
    const target = new Date(event.date).getTime();
    const now = new Date().getTime();
    return Math.min(100, Math.max(0, Math.round(((now - created) / (target - created)) * 100)));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Confetti active={showConfetti} />

      <ViewShot ref={viewShotRef} style={styles.viewShot}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Section - Simplified */}
          <View style={styles.heroSection}>
            {event.image ? (
              <Image source={{ uri: event.image }} style={styles.heroImage} />
            ) : (
              <View style={[styles.heroPlaceholder, { backgroundColor: colors.card }]}>
                <ThemedText style={styles.heroEmoji}>
                  {isPassed ? '🎉' : category.emoji}
                </ThemedText>
              </View>
            )}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)', colors.background]}
              style={styles.heroGradient}
            />
          </View>

          {/* Main Content Card */}
          <View style={[styles.mainCard, { backgroundColor: colors.card }]}>
            {/* Category Chip */}
            <View style={[styles.categoryChip, { backgroundColor: colors.primary + '20' }]}>
              <ThemedText style={[styles.categoryText, { color: colors.primary }]}>
                {category.emoji} {category.name}
              </ThemedText>
            </View>

            {/* Title */}
            <ThemedText style={[styles.eventTitle, { color: colors.text }]}>
              {event.title}
            </ThemedText>

            {/* Date */}
            <View style={styles.dateRow}>
              <Feather name="calendar" size={14} color={colors.textSecondary} />
              <ThemedText style={[styles.eventDate, { color: colors.textSecondary }]}>
                {formatDate(event.date)}
              </ThemedText>
            </View>

            {/* Recurrence Badge */}
            {event.recurrence !== 'none' && (
              <View style={[styles.badge, { backgroundColor: colors.background }]}>
                <Feather name="repeat" size={12} color={colors.primary} />
                <ThemedText style={[styles.badgeText, { color: colors.primary }]}>
                  Repeats {event.recurrence}
                </ThemedText>
              </View>
            )}

            {/* Notes Section */}
            {event.notes && (
              <View style={[styles.notesSection, { backgroundColor: colors.background }]}>
                <Feather name="file-text" size={14} color={colors.textSecondary} />
                <ThemedText style={[styles.notesText, { color: colors.text }]}>
                  {event.notes}
                </ThemedText>
              </View>
            )}

            {/* Countdown Section */}
            <View style={styles.countdownSection}>
              <ThemedText style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {isPassed ? 'COMPLETED' : 'COUNTDOWN'}
              </ThemedText>

              <View style={styles.countdownRow}>
                {/* Days */}
                <View style={styles.countdownItem}>
                  <View style={[styles.countdownBox, { backgroundColor: colors.background }]}>
                    <ThemedText style={[styles.countdownNumber, { color: colors.primary }]}>
                      {String(isPassed ? 0 : timeLeft.days).padStart(2, '0')}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.countdownLabel, { color: colors.textSecondary }]}>
                    days
                  </ThemedText>
                </View>

                <ThemedText style={[styles.countdownSeparator, { color: colors.textSecondary }]}>:</ThemedText>

                {/* Hours */}
                <View style={styles.countdownItem}>
                  <View style={[styles.countdownBox, { backgroundColor: colors.background }]}>
                    <ThemedText style={[styles.countdownNumber, { color: colors.primary }]}>
                      {String(timeLeft.hours).padStart(2, '0')}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.countdownLabel, { color: colors.textSecondary }]}>
                    hrs
                  </ThemedText>
                </View>

                <ThemedText style={[styles.countdownSeparator, { color: colors.textSecondary }]}>:</ThemedText>

                {/* Minutes */}
                <View style={styles.countdownItem}>
                  <View style={[styles.countdownBox, { backgroundColor: colors.background }]}>
                    <ThemedText style={[styles.countdownNumber, { color: colors.primary }]}>
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.countdownLabel, { color: colors.textSecondary }]}>
                    min
                  </ThemedText>
                </View>

                <ThemedText style={[styles.countdownSeparator, { color: colors.textSecondary }]}>:</ThemedText>

                {/* Seconds */}
                <View style={styles.countdownItem}>
                  <View style={[styles.countdownBox, { backgroundColor: colors.background }]}>
                    <ThemedText style={[styles.countdownNumber, { color: colors.primary }]}>
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </ThemedText>
                  </View>
                  <ThemedText style={[styles.countdownLabel, { color: colors.textSecondary }]}>
                    sec
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Progress Bar - Only if not passed */}
            {!isPassed && (
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <ThemedText style={[styles.progressText, { color: colors.textSecondary }]}>
                    Progress
                  </ThemedText>
                  <ThemedText style={[styles.progressPercent, { color: colors.primary }]}>
                    {getProgress()}%
                  </ThemedText>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: colors.background }]}>
                  <View
                    style={[styles.progressFill, { backgroundColor: colors.primary, width: `${getProgress()}%` }]}
                  />
                </View>
              </View>
            )}

            {/* Reminder Badge */}
            {event.reminder !== 'none' && (
              <View style={[styles.reminderRow, { backgroundColor: colors.background }]}>
                <Feather name="bell" size={16} color={colors.primary} />
                <ThemedText style={[styles.reminderText, { color: colors.text }]}>
                  Reminder: {event.reminder === 'same_day' ? 'On the day' :
                    event.reminder === '1_day' ? '1 day before' :
                      event.reminder === '3_days' ? '3 days before' : '1 week before'}
                </ThemedText>
              </View>
            )}
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.card }]}
              onPress={handlePin}
            >
              <Feather
                name={event.isPinned ? "bookmark" : "bookmark"}
                size={20}
                color={event.isPinned ? colors.primary : colors.textSecondary}
              />
              <ThemedText style={[styles.quickActionText, { color: event.isPinned ? colors.primary : colors.text }]}>
                {event.isPinned ? 'Pinned' : 'Pin'}
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.card }]}
              onPress={handleEdit}
            >
              <Feather name="edit-2" size={20} color={colors.textSecondary} />
              <ThemedText style={[styles.quickActionText, { color: colors.text }]}>
                Edit
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.primary }]}
              onPress={handleShare}
              disabled={sharing}
            >
              <Feather name="share" size={20} color="#000" />
              <ThemedText style={[styles.quickActionText, { color: '#000', fontWeight: '700' }]}>
                {sharing ? '...' : 'Share'}
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.card }]}
              onPress={handleDelete}
            >
              <Feather name="trash-2" size={20} color="#EF4444" />
              <ThemedText style={[styles.quickActionText, { color: '#EF4444' }]}>
                Delete
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </ViewShot>

      {/* Back Button */}
      <TouchableOpacity
        style={[styles.backButton, { top: insets.top + 10 }]}
        onPress={() => router.back()}
      >
        <BlurView intensity={80} tint={theme} style={styles.blurButton}>
          <Feather name="arrow-left" size={22} color={colors.text} />
        </BlurView>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  viewShot: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Hero Section
  heroSection: {
    height: 220,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroEmoji: {
    fontSize: 64,
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },

  // Main Card
  mainCard: {
    marginTop: -30,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 24,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  eventTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  eventDate: {
    fontSize: 14,
    fontWeight: '500',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  notesSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },
  notesText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },

  // Countdown Section
  countdownSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownItem: {
    alignItems: 'center',
  },
  countdownBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownNumber: {
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  countdownSeparator: {
    fontSize: 20,
    fontWeight: '600',
    marginHorizontal: 6,
    marginBottom: 20,
  },

  // Progress
  progressSection: {
    marginTop: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Reminder
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
  },
  reminderText: {
    fontSize: 13,
    fontWeight: '500',
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 6,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Back Button
  backButton: {
    position: 'absolute',
    left: 16,
    zIndex: 10,
  },
  blurButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});
