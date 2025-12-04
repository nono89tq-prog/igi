export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: 'birthday', name: 'Birthday', emoji: '🎂', color: '#FF6B9D' },
  { id: 'vacation', name: 'Vacation', emoji: '🏖️', color: '#00D4AA' },
  { id: 'exam', name: 'Exam', emoji: '📚', color: '#6366F1' },
  { id: 'work', name: 'Work', emoji: '💼', color: '#F59E0B' },
  { id: 'goal', name: 'Goal', emoji: '🎯', color: '#10B981' },
  { id: 'holiday', name: 'Holiday', emoji: '🎄', color: '#EF4444' },
  { id: 'wedding', name: 'Wedding', emoji: '💒', color: '#EC4899' },
  { id: 'concert', name: 'Concert', emoji: '🎵', color: '#8B5CF6' },
  { id: 'other', name: 'Other', emoji: '📅', color: '#6B7280' },
];

export const CUSTOM_COLORS = [
  '#FF6B9D',
  '#FF6B6B',
  '#EF4444',
  '#F59E0B',
  '#FBBF24',
  '#C4F042',
  '#10B981',
  '#00D4AA',
  '#06B6D4',
  '#3B82F6',
  '#6366F1',
  '#8B5CF6',
  '#A855F7',
  '#EC4899',
  '#6B7280',
];

export const RECURRENCE_OPTIONS = [
  { id: 'none', label: 'One-time' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'weekly', label: 'Weekly' },
];

export const REMINDER_OPTIONS = [
  { id: 'none', label: 'No reminder' },
  { id: 'same_day', label: 'On the day' },
  { id: '1_day', label: '1 day before' },
  { id: '3_days', label: '3 days before' },
  { id: '1_week', label: '1 week before' },
];

export const getCategoryById = (id: string): Category => {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
};

export const getCategoryColor = (categoryId: string, customColor?: string): string => {
  if (customColor) return customColor;
  return getCategoryById(categoryId).color;
};
