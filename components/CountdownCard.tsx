import React from 'react';
import { StyleSheet, TouchableOpacity, View, Image } from 'react-native';
import { MotiView } from 'moti';
import { useTheme } from '../context/ThemeContext';
import { Event } from '../context/EventsContext';
import { calculateDaysLeft, formatShortDate, isEventPassed } from '../utils/dateUtils';
import { getCategoryById, getCategoryColor } from '../utils/categories';
import { ThemedText } from './ThemedText';

interface CountdownCardProps {
  event: Event;
  onPress: () => void;
  index: number;
}

export const CountdownCard: React.FC<CountdownCardProps> = ({ event, onPress, index }) => {
  const { colors } = useTheme();
  const daysLeft = calculateDaysLeft(event.date);
  const isPassed = isEventPassed(event.date);
  const category = getCategoryById(event.category);
  const eventColor = getCategoryColor(event.category, event.customColor);

  return (
    <MotiView
      from={{ opacity: 0, translateY: 30 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 400, delay: index * 80 }}
    >
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.shadow,
          },
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={[styles.categoryStripe, { backgroundColor: eventColor }]} />
        
        <View style={styles.cardContent}>
          <View style={styles.leftSection}>
            {event.image ? (
              <Image source={{ uri: event.image }} style={styles.eventImage} />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: eventColor }]}>
                <ThemedText style={styles.placeholderEmoji}>
                  {isPassed ? '✓' : category.emoji}
                </ThemedText>
              </View>
            )}
          </View>
          
          <View style={styles.middleSection}>
            <ThemedText style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>
              {event.title}
            </ThemedText>
            <View style={styles.metaRow}>
              <ThemedText style={[styles.eventDate, { color: colors.textSecondary }]}>
                {formatShortDate(event.date)}
              </ThemedText>
              {event.recurrence !== 'none' && (
                <View style={[styles.recurrenceBadge, { backgroundColor: colors.border }]}>
                  <ThemedText style={[styles.recurrenceText, { color: colors.textSecondary }]}>
                    {event.recurrence === 'yearly' ? '🔄 Yearly' : 
                     event.recurrence === 'monthly' ? '🔄 Monthly' : '🔄 Weekly'}
                  </ThemedText>
                </View>
              )}
            </View>
          </View>
          
          <View style={styles.rightSection}>
            <View style={[
              styles.daysContainer,
              { backgroundColor: isPassed ? colors.textSecondary : eventColor }
            ]}>
              <ThemedText style={[styles.daysNumber, { color: isPassed ? '#fff' : '#000' }]}>
                {isPassed ? '0' : daysLeft}
              </ThemedText>
              <ThemedText style={[styles.daysLabel, { color: isPassed ? '#fff' : '#000' }]}>
                {isPassed ? 'done' : daysLeft === 1 ? 'day' : 'days'}
              </ThemedText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  categoryStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 20,
  },
  leftSection: {
    marginRight: 14,
  },
  eventImage: {
    width: 56,
    height: 56,
    borderRadius: 14,
  },
  imagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: {
    fontSize: 24,
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
  },
  eventTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  eventDate: {
    fontSize: 14,
  },
  recurrenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  recurrenceText: {
    fontSize: 11,
  },
  rightSection: {
    marginLeft: 12,
  },
  daysContainer: {
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    minWidth: 70,
  },
  daysNumber: {
    fontSize: 28,
    fontWeight: '700',
  },
  daysLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
