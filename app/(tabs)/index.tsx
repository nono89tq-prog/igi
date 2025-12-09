import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Alert,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import SwipeableItem, { OpenDirection } from 'react-native-swipeable-item';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useEvents } from '../../context/EventsContext';
import { CountdownCard } from '../../components/CountdownCard';
import { FloatingAddButton } from '../../components/FloatingAddButton';
import { HeroCountdownCard } from '../../components/HeroCountdownCard';
import { SkeletonCard } from '../../components/SkeletonCard';
import { EmptyState } from '../../components/EmptyState';
import { ThemedText } from '../../components/ThemedText';
import { SearchBar } from '../../components/SearchBar';
import { SortFilter } from '../../components/SortFilter';
import { CalendarModal } from '../../components/CalendarModal';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function HomeScreen() {
  const { colors, theme } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    filteredEvents,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    categoryFilter,
    setCategoryFilter,
    events,
    deleteEvent,
    updateEvent,
    isLoading,
  } = useEvents();
  const router = useRouter();
  const [showCalendar, setShowCalendar] = useState(false);

  // Animate layout changes when events are reordered
  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [filteredEvents, sortOption]);

  const handleEventPress = (eventId: string) => {
    router.push(`/event/${eventId}`);
  };

  const handleAddPress = () => {
    router.push('/(tabs)/add');
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Event',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteEvent(id)
        },
      ]
    );
  };

  const handlePin = (id: string, currentStatus: boolean) => {
    updateEvent(id, { isPinned: !currentStatus });
  };

  const renderUnderlayLeft = ({ item, close }: any) => (
    <View style={styles.underlayLeft}>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => {
          handlePin(item.id, item.isPinned);
          close();
        }}
      >
        <Feather name="bookmark" size={22} color="#000" />
        <ThemedText style={styles.actionText}>Pin</ThemedText>
      </TouchableOpacity>
    </View>
  );

  const renderUnderlayRight = ({ item, close }: any) => (
    <View style={styles.underlayRight}>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => {
          handleDelete(item.id);
          close();
        }}
      >
        <Feather name="trash-2" size={22} color="#fff" />
        <ThemedText style={styles.actionText}>Delete</ThemedText>
      </TouchableOpacity>
    </View>
  );

  const hasEvents = events.length > 0;
  const pinnedEvent = filteredEvents.find(e => e.isPinned);
  const listEvents = filteredEvents.filter(e => !e.isPinned);
  const hasResults = listEvents.length > 0 || !!pinnedEvent;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />

      <View style={[styles.headerRow, { paddingTop: insets.top + 20 }]}>
        <View>
          <ThemedText style={[styles.greeting, { color: colors.textSecondary }]}>
            Welcome back
          </ThemedText>
          <ThemedText style={[styles.title, { color: colors.text }]}>
            Your Countdowns
          </ThemedText>
        </View>
        <TouchableOpacity
          style={[styles.calendarButton, { backgroundColor: colors.card }]}
          onPress={() => setShowCalendar(true)}
        >
          <Feather name="calendar" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {hasEvents && (
        <>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <SortFilter
            sortOption={sortOption}
            onSortChange={setSortOption}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
          />
        </>
      )}

      {isLoading ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3, 4, 5].map((key) => (
            <View key={key} style={styles.skeletonContainer}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      ) : !hasEvents ? (
        <EmptyState type="home" onAddPress={handleAddPress} />
      ) : !hasResults ? (
        <EmptyState type="search" />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {pinnedEvent && (
            <HeroCountdownCard
              event={pinnedEvent}
              onPress={() => handleEventPress(pinnedEvent.id)}
            />
          )}

          {listEvents.map((event, index) => (
            <View key={event.id} style={styles.swipeableContainer}>
              <SwipeableItem
                key={`${event.id}-${event.isPinned}`}
                item={event}
                renderUnderlayLeft={renderUnderlayLeft}
                renderUnderlayRight={renderUnderlayRight}
                snapPointsLeft={[100]}
                snapPointsRight={[100]}
                overSwipe={20}
                onChange={({ openDirection }) => {
                  if (openDirection === OpenDirection.LEFT) {
                    handlePin(event.id, event.isPinned ?? false);
                  } else if (openDirection === OpenDirection.RIGHT) {
                    handleDelete(event.id);
                  }
                }}
              >
                <CountdownCard
                  event={event}
                  onPress={() => handleEventPress(event.id)}
                  index={index}
                />
              </SwipeableItem>
            </View>
          ))}
          <View style={styles.bottomSpace} />
        </ScrollView>
      )
      }

      <FloatingAddButton onPress={handleAddPress} />

      <CalendarModal
        visible={showCalendar}
        onClose={() => setShowCalendar(false)}
        events={events}
        onEventPress={handleEventPress}
      />
    </View >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
  },
  bottomSpace: {
    height: 100,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  noResultsEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 16,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  noResultsSubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  swipeableContainer: {
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 20,
    overflow: 'hidden',
  },
  underlayLeft: {
    flex: 1,
    backgroundColor: '#FFD166',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 24,
  },
  underlayRight: {
    flex: 1,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 24,
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  skeletonContainer: {
    marginHorizontal: 20,
    marginVertical: 8,
  },
});
