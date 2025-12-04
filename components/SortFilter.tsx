import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { MotiView } from 'moti';
import { useTheme } from '../context/ThemeContext';
import { SortOption } from '../context/EventsContext';
import { CATEGORIES } from '../utils/categories';
import { ThemedText } from './ThemedText';

interface SortFilterProps {
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  categoryFilter: string | null;
  onCategoryChange: (category: string | null) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'date_asc', label: 'Date (Earliest)' },
  { value: 'date_desc', label: 'Date (Latest)' },
  { value: 'name_asc', label: 'Name (A-Z)' },
  { value: 'name_desc', label: 'Name (Z-A)' },
  { value: 'created', label: 'Recently Added' },
];

export const SortFilter: React.FC<SortFilterProps> = ({
  sortOption,
  onSortChange,
  categoryFilter,
  onCategoryChange,
}) => {
  const { colors } = useTheme();
  const [showSortModal, setShowSortModal] = useState(false);

  const currentSort = SORT_OPTIONS.find(s => s.value === sortOption);
  const currentCategory = categoryFilter 
    ? CATEGORIES.find(c => c.id === categoryFilter) 
    : null;

  return (
    <>
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: 300 }}
        style={styles.container}
      >
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={() => setShowSortModal(true)}
          >
            <Feather name="sliders" size={14} color={colors.primary} />
            <ThemedText style={[styles.filterText, { color: colors.text }]}>
              {currentSort?.label || 'Sort'}
            </ThemedText>
            <Feather name="chevron-down" size={14} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.categoryChip,
              !categoryFilter && styles.categoryChipActive,
              { 
                backgroundColor: !categoryFilter ? colors.primary : colors.card,
                borderColor: !categoryFilter ? colors.primary : colors.border,
              }
            ]}
            onPress={() => onCategoryChange(null)}
          >
            <ThemedText style={[
              styles.categoryText,
              { color: !categoryFilter ? '#000' : colors.text }
            ]}>
              All
            </ThemedText>
          </TouchableOpacity>

          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                categoryFilter === category.id && styles.categoryChipActive,
                { 
                  backgroundColor: categoryFilter === category.id ? category.color : colors.card,
                  borderColor: categoryFilter === category.id ? category.color : colors.border,
                }
              ]}
              onPress={() => onCategoryChange(category.id)}
            >
              <ThemedText style={styles.categoryEmoji}>{category.emoji}</ThemedText>
              <ThemedText style={[
                styles.categoryText,
                { color: categoryFilter === category.id ? '#000' : colors.text }
              ]}>
                {category.name}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </MotiView>

      <Modal
        visible={showSortModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSortModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowSortModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <ThemedText style={[styles.modalTitle, { color: colors.text }]}>
              Sort By
            </ThemedText>
            {SORT_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.sortOption,
                  sortOption === option.value && { backgroundColor: colors.border }
                ]}
                onPress={() => {
                  onSortChange(option.value);
                  setShowSortModal(false);
                }}
              >
                <ThemedText style={[styles.sortOptionText, { color: colors.text }]}>
                  {option.label}
                </ThemedText>
                {sortOption === option.value && (
                  <Feather name="check" size={18} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  categoryChipActive: {
    borderWidth: 0,
  },
  categoryEmoji: {
    fontSize: 14,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  sortOptionText: {
    fontSize: 16,
  },
});
