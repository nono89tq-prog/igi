import React from 'react';
import { StyleSheet, View, ScrollView, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useTheme } from '../../context/ThemeContext';
import { useEvents } from '../../context/EventsContext';
import { CountdownCard } from '../../components/CountdownCard';
import { FloatingAddButton } from '../../components/FloatingAddButton';
import { EmptyState } from '../../components/EmptyState';
import { ThemedText } from '../../components/ThemedText';
import { SearchBar } from '../../components/SearchBar';
import { SortFilter } from '../../components/SortFilter';

export default function HomeScreen() {
  const { colors, theme } = useTheme();
  const { 
    filteredEvents, 
    searchQuery, 
    setSearchQuery,
    sortOption,
    setSortOption,
    categoryFilter,
    setCategoryFilter,
    events,
  } = useEvents();
  const router = useRouter();

  const handleEventPress = (eventId: string) => {
    router.push(`/event/${eventId}`);
  };

  const handleAddPress = () => {
    router.push('/(tabs)/add');
  };

  const hasEvents = events.length > 0;
  const hasResults = filteredEvents.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <MotiView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
        style={styles.header}
      >
        <ThemedText style={[styles.greeting, { color: colors.textSecondary }]}>
          Welcome back
        </ThemedText>
        <ThemedText style={[styles.title, { color: colors.text }]}>
          Your Countdowns
        </ThemedText>
      </MotiView>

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

      {!hasEvents ? (
        <EmptyState />
      ) : !hasResults ? (
        <View style={styles.noResultsContainer}>
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring' }}
          >
            <ThemedText style={[styles.noResultsEmoji]}>
              🔍
            </ThemedText>
            <ThemedText style={[styles.noResultsText, { color: colors.textSecondary }]}>
              No events found
            </ThemedText>
            <ThemedText style={[styles.noResultsSubtext, { color: colors.textSecondary }]}>
              Try a different search or filter
            </ThemedText>
          </MotiView>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredEvents.map((event, index) => (
            <CountdownCard
              key={event.id}
              event={event}
              onPress={() => handleEventPress(event.id)}
              index={index}
            />
          ))}
          <View style={styles.bottomSpace} />
        </ScrollView>
      )}

      <FloatingAddButton onPress={handleAddPress} />
    </View>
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
});
