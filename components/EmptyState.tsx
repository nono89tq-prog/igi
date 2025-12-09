import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { ThemedText } from './ThemedText';

interface EmptyStateProps {
  type?: 'home' | 'search' | 'calendar';
  onAddPress?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type = 'home', onAddPress }) => {
  const { colors } = useTheme();

  const getContent = () => {
    switch (type) {
      case 'search':
        return {
          emoji: '🔍',
          title: 'No results found',
          subtitle: 'Try a different search term or filter',
          showButton: false,
        };
      case 'calendar':
        return {
          emoji: '📅',
          title: 'No events today',
          subtitle: 'Select another date or create a new event',
          showButton: false,
        };
      default:
        return {
          emoji: '🎯',
          title: 'Start Your Countdown',
          subtitle: 'Create your first event and never miss an important moment',
          showButton: true,
        };
    }
  };

  const content = getContent();

  return (
    <View style={styles.container}>
      {/* Simple icon container */}
      <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
        <ThemedText style={styles.emoji}>{content.emoji}</ThemedText>
      </View>

      {/* Text content */}
      <ThemedText style={[styles.title, { color: colors.text }]}>
        {content.title}
      </ThemedText>
      <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
        {content.subtitle}
      </ThemedText>

      {/* CTA Button */}
      {content.showButton && onAddPress && (
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.primary }]}
          onPress={onAddPress}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={20} color="#000" />
          <ThemedText style={styles.ctaText}>Add Event</ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 100,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
    marginBottom: 24,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
});
