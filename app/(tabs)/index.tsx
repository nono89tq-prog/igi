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

export default function HomeScreen() {
  const { colors, theme } = useTheme();
  const { events } = useEvents();
  const router = useRouter();

  const handleEventPress = (eventId: string) => {
    router.push(`/event/${eventId}`);
  };

  const handleAddPress = () => {
    router.push('/(tabs)/add');
  };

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

      {events.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {events.map((event, index) => (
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
});
