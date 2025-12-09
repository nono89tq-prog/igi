import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MotiView } from 'moti';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../context/ThemeContext';
import { useEvents, RecurrenceType, ReminderType } from '../../context/EventsContext';
import { CATEGORIES, RECURRENCE_OPTIONS, REMINDER_OPTIONS } from '../../utils/categories';
import { ThemedText } from '../../components/ThemedText';
import { PrimaryButton } from '../../components/PrimaryButton';

// Accent yellow for selections
const ACCENT_YELLOW = '#FFD93D';

export default function AddEventScreen() {
  const { colors, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { addEvent, updateEvent, getEvent } = useEvents();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('other');

  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [reminder, setReminder] = useState<ReminderType>('none');

  React.useEffect(() => {
    if (id) {
      const event = getEvent(id);
      if (event) {
        setTitle(event.title);
        const eventDate = new Date(event.date);
        setDate(eventDate);
        setTime(eventDate);
        setImage(event.image || null);
        setCategory(event.category);
        setRecurrence(event.recurrence);
        setReminder(event.reminder);
        setNotes(event.notes || '');
      }
    }
  }, [id]);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos to add an event image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  // Combine date and time for the final event date
  const getCombinedDateTime = () => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes(), 0, 0);
    return combined;
  };

  const formatTime = (dateObj: Date) => {
    return dateObj.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter an event title.');
      return;
    }

    setLoading(true);

    try {
      const combinedDateTime = getCombinedDateTime();
      if (id) {
        await updateEvent(id, {
          title: title.trim(),
          date: combinedDateTime.toISOString(),
          image: image || undefined,
          category,
          recurrence,
          reminder,
          notes: notes.trim() || undefined,
        });
      } else {
        await addEvent({
          title: title.trim(),
          date: combinedDateTime.toISOString(),
          image: image || undefined,
          category,
          recurrence,
          reminder,
          notes: notes.trim() || undefined,
        });
      }

      if (id) {
        router.back();
      } else {
        setTitle('');
        setNotes('');
        setDate(new Date());
        setImage(null);
        setCategory('other');
        setRecurrence('none');
        setReminder('none');
        router.push('/(tabs)/');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = CATEGORIES.find(c => c.id === category);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
          style={[styles.header, { paddingTop: insets.top + 20 }]}
        >
          <ThemedText style={[styles.title, { color: colors.text }]}>
            {id ? 'Edit Event' : 'Add Event'}
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
            {id ? 'Update your countdown' : 'Create a new countdown'}
          </ThemedText>
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Event Title
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Birthday, Vacation, Exam..."
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
            maxLength={50}
          />
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Notes (Optional)
          </ThemedText>
          <TextInput
            style={[
              styles.notesInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Add any notes or description..."
            placeholderTextColor={colors.textSecondary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={200}
          />
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Category
          </ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: category === cat.id ? ACCENT_YELLOW : colors.card,
                    borderColor: category === cat.id ? ACCENT_YELLOW : colors.border,
                  }
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <ThemedText style={styles.categoryEmoji}>{cat.emoji}</ThemedText>
                <ThemedText style={[
                  styles.categoryName,
                  { color: category === cat.id ? '#000' : colors.text }
                ]}>
                  {cat.name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </MotiView>



        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Event Date
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.dateButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setShowDatePicker(true)}
          >
            <Feather name="calendar" size={20} color={colors.textSecondary} />
            <ThemedText style={[styles.dateText, { color: colors.text }]}>
              {date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </ThemedText>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              minimumDate={new Date()}
              themeVariant={theme}
            />
          )}
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Event Time
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.dateButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setShowTimePicker(true)}
          >
            <Feather name="clock" size={20} color={colors.textSecondary} />
            <ThemedText style={[styles.dateText, { color: colors.text }]}>
              {formatTime(time)}
            </ThemedText>
          </TouchableOpacity>

          {showTimePicker && (
            <DateTimePicker
              value={time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
              themeVariant={theme}
            />
          )}
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Repeat
          </ThemedText>
          <View style={styles.optionsRow}>
            {RECURRENCE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionChip,
                  {
                    backgroundColor: recurrence === option.id ? ACCENT_YELLOW : colors.card,
                    borderColor: recurrence === option.id ? ACCENT_YELLOW : colors.border,
                  }
                ]}
                onPress={() => setRecurrence(option.id as RecurrenceType)}
              >
                <ThemedText style={[
                  styles.optionText,
                  { color: recurrence === option.id ? '#000' : colors.text }
                ]}>
                  {option.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Reminder
          </ThemedText>
          <View style={styles.optionsRow}>
            {REMINDER_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionChip,
                  {
                    backgroundColor: reminder === option.id ? ACCENT_YELLOW : colors.card,
                    borderColor: reminder === option.id ? ACCENT_YELLOW : colors.border,
                  }
                ]}
                onPress={() => setReminder(option.id as ReminderType)}
              >
                <ThemedText style={[
                  styles.optionText,
                  { color: reminder === option.id ? '#000' : colors.text }
                ]}>
                  {option.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
        >
          <ThemedText style={[styles.label, { color: colors.text }]}>
            Event Photo (Optional)
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.imageButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={handlePickImage}
          >
            {image ? (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: image }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={[styles.removeImageButton, { backgroundColor: theme === 'dark' ? '#333' : '#ddd' }]}
                  onPress={() => setImage(null)}
                >
                  <Feather name="x" size={16} color="#000" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Feather name="image" size={32} color={colors.textSecondary} />
                <ThemedText style={[styles.imagePlaceholderText, { color: colors.textSecondary }]}>
                  Tap to add a photo
                </ThemedText>
              </View>
            )}
          </TouchableOpacity>
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 250 }}
          style={styles.buttonContainer}
        >
          <PrimaryButton
            title={id ? 'Update Countdown' : 'Create Countdown'}
            onPress={handleSave}
            loading={loading}
            disabled={!title.trim()}
          />
        </MotiView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 20,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
  },
  notesInput: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 15,
    minHeight: 80,
  },
  categoryScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
  },
  categoryEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
  },

  dateButton: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    marginLeft: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  imageButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  imagePlaceholderText: {
    marginTop: 10,
    fontSize: 15,
  },
  imagePreviewContainer: {
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 14,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    marginTop: 32,
  },
});
