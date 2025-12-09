import React, { useState, useMemo } from 'react';
import {
    StyleSheet,
    View,
    Modal,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Event } from '../context/EventsContext';
import { ThemedText } from './ThemedText';
import { getCategoryById, getCategoryColor } from '../utils/categories';

interface CalendarModalProps {
    visible: boolean;
    onClose: () => void;
    events: Event[];
    onEventPress: (eventId: string) => void;
}

const { width } = Dimensions.get('window');
const DAY_SIZE = (width - 60) / 7;

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export const CalendarModal: React.FC<CalendarModalProps> = ({
    visible,
    onClose,
    events,
    onEventPress,
}) => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

    const calendarDays = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        let startDay = firstDay.getDay() - 1;
        if (startDay < 0) startDay = 6;
        const days: (Date | null)[] = [];
        for (let i = 0; i < startDay; i++) days.push(null);
        for (let i = 1; i <= lastDay.getDate(); i++) days.push(new Date(year, month, i));
        return days;
    }, [currentDate]);

    const getEventsForDate = (date: Date): Event[] => {
        return events.filter(event => {
            const eventDate = new Date(event.date);
            return (
                eventDate.getFullYear() === date.getFullYear() &&
                eventDate.getMonth() === date.getMonth() &&
                eventDate.getDate() === date.getDate()
            );
        });
    };

    const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

    const goToPrevMonth = () => {
        Haptics.selectionAsync();
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        Haptics.selectionAsync();
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate();
    };

    const isSelected = (date: Date) => {
        if (!selectedDate) return false;
        return date.getFullYear() === selectedDate.getFullYear() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getDate() === selectedDate.getDate();
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const handleDateSelect = (date: Date) => {
        Haptics.selectionAsync();
        setSelectedDate(date);
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Feather name="x" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <ThemedText style={[styles.headerTitle, { color: colors.text }]}>Calendar</ThemedText>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.monthNav}>
                    <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
                        <Feather name="chevron-left" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <ThemedText style={[styles.monthTitle, { color: colors.text }]}>
                        {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </ThemedText>
                    <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
                        <Feather name="chevron-right" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.weekdayRow}>
                    {WEEKDAYS.map((day) => (
                        <View key={day} style={styles.weekdayCell}>
                            <ThemedText style={[styles.weekdayText, { color: colors.textSecondary }]}>{day}</ThemedText>
                        </View>
                    ))}
                </View>

                <View style={styles.calendarGrid}>
                    {calendarDays.map((date, index) => {
                        if (!date) return <View key={`empty-${index}`} style={styles.dayCell} />;
                        const dayEvents = getEventsForDate(date);
                        const hasEvents = dayEvents.length > 0;
                        const today = isToday(date);
                        const selected = isSelected(date);

                        return (
                            <TouchableOpacity key={date.toISOString()} style={styles.dayCell} onPress={() => handleDateSelect(date)}>
                                <View style={[
                                    styles.dayContent,
                                    today && { backgroundColor: colors.primary },
                                    selected && !today && { backgroundColor: colors.card, borderColor: colors.primary, borderWidth: 2 },
                                ]}>
                                    <ThemedText style={[styles.dayText, { color: colors.text }, today && { color: '#000', fontWeight: '700' }]}>
                                        {date.getDate()}
                                    </ThemedText>
                                </View>
                                {hasEvents && (
                                    <View style={styles.eventDots}>
                                        {dayEvents.slice(0, 3).map((event) => (
                                            <View key={event.id} style={[styles.eventDot, { backgroundColor: getCategoryColor(event.category, event.customColor) }]} />
                                        ))}
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={[styles.eventsSection, { borderTopColor: colors.border }]}>
                    <ThemedText style={[styles.eventsSectionTitle, { color: colors.textSecondary }]}>Scheduled Reminders</ThemedText>
                    <ScrollView style={styles.eventsList} showsVerticalScrollIndicator={false}>
                        {selectedDateEvents.length === 0 ? (
                            <View style={styles.noEvents}>
                                <ThemedText style={[styles.noEventsText, { color: colors.textSecondary }]}>No events on this date</ThemedText>
                            </View>
                        ) : (
                            selectedDateEvents.map((event) => {
                                const category = getCategoryById(event.category);
                                const eventColor = getCategoryColor(event.category, event.customColor);
                                return (
                                    <TouchableOpacity
                                        key={event.id}
                                        style={[styles.eventCard, { backgroundColor: colors.card, borderLeftColor: eventColor }]}
                                        onPress={() => { onClose(); onEventPress(event.id); }}
                                    >
                                        <View style={styles.eventCardHeader}>
                                            <View style={[styles.eventIcon, { backgroundColor: eventColor + '20' }]}>
                                                <ThemedText style={styles.eventEmoji}>{category.emoji}</ThemedText>
                                            </View>
                                            <View style={styles.eventInfo}>
                                                <ThemedText style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>{event.title}</ThemedText>
                                                <ThemedText style={[styles.eventTime, { color: colors.textSecondary }]}>{formatTime(event.date)}</ThemedText>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                        <View style={{ height: 40 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 16 },
    closeButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '600' },
    monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
    navButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    monthTitle: { fontSize: 20, fontWeight: '700' },
    weekdayRow: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 8 },
    weekdayCell: { width: DAY_SIZE, alignItems: 'center' },
    weekdayText: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
    calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20 },
    dayCell: { width: DAY_SIZE, height: DAY_SIZE + 8, alignItems: 'center', paddingTop: 4 },
    dayContent: { width: DAY_SIZE - 8, height: DAY_SIZE - 8, borderRadius: (DAY_SIZE - 8) / 2, justifyContent: 'center', alignItems: 'center' },
    dayText: { fontSize: 15, fontWeight: '500' },
    eventDots: { flexDirection: 'row', gap: 3, marginTop: 2 },
    eventDot: { width: 5, height: 5, borderRadius: 2.5 },
    eventsSection: { flex: 1, marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
    eventsSectionTitle: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, paddingHorizontal: 20, marginBottom: 12 },
    eventsList: { flex: 1, paddingHorizontal: 20 },
    noEvents: { alignItems: 'center', paddingVertical: 32 },
    noEventsText: { fontSize: 14 },
    eventCard: { borderRadius: 12, borderLeftWidth: 4, padding: 14, marginBottom: 10 },
    eventCardHeader: { flexDirection: 'row', alignItems: 'center' },
    eventIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    eventEmoji: { fontSize: 18 },
    eventInfo: { flex: 1 },
    eventTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
    eventTime: { fontSize: 13 },
});
