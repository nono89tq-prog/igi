import React, { useRef, useEffect, useState } from 'react';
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
import { calculateDaysLeft, formatDate, isEventPassed } from '../../utils/dateUtils';
import { ThemedText } from '../../components/ThemedText';
import { PrimaryButton } from '../../components/PrimaryButton';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, theme } = useTheme();
  const { getEvent, deleteEvent } = useEvents();
  const router = useRouter();
  const viewShotRef = useRef<ViewShot>(null);
  const [sharing, setSharing] = useState(false);

  const event = getEvent(id);

  if (!event) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedText style={{ color: colors.text }}>Event not found</ThemedText>
      </View>
    );
  }

  const daysLeft = calculateDaysLeft(event.date);
  const isPassed = isEventPassed(event.date);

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
            {event.image && (
              <MotiView
                from={{ opacity: 0, translateY: -20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: 'timing', duration: 500 }}
                style={styles.imageContainer}
              >
                <Image source={{ uri: event.image }} style={styles.eventImage} />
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
                { backgroundColor: isPassed ? colors.textSecondary : colors.primary }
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
          style={styles.shareButton}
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
  eventTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  eventDate: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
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
  appBranding: {
    marginTop: 40,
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
