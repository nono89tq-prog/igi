import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getNextRecurrence } from '../utils/dateUtils';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type RecurrenceType = 'none' | 'yearly' | 'monthly' | 'weekly';
export type ReminderType = 'none' | 'same_day' | '1_day' | '3_days' | '1_week';

export interface Event {
  id: string;
  title: string;
  date: string;
  image?: string;
  createdAt: string;
  category: string;
  customColor?: string;
  recurrence: RecurrenceType;
  reminder: ReminderType;
  notificationId?: string;
  isPinned?: boolean;
  notes?: string;
}

export type SortOption = 'date_asc' | 'date_desc' | 'name_asc' | 'name_desc' | 'created';

interface EventsContextType {
  events: Event[];
  addEvent: (event: Omit<Event, 'id' | 'createdAt'>) => Promise<void>;
  updateEvent: (id: string, updates: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  getEvent: (id: string) => Event | undefined;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  filteredEvents: Event[];
  categoryFilter: string | null;
  setCategoryFilter: (category: string | null) => void;
  isLoading: boolean;
}

const EventsContext = createContext<EventsContextType | undefined>(undefined);

const STORAGE_KEY = 'countdown_events';

const getReminderOffset = (reminder: ReminderType): number => {
  switch (reminder) {
    case 'same_day':
      return 0;
    case '1_day':
      return 1 * 24 * 60 * 60 * 1000;
    case '3_days':
      return 3 * 24 * 60 * 60 * 1000;
    case '1_week':
      return 7 * 24 * 60 * 60 * 1000;
    default:
      return 0;
  }
};

// Category emoji mapping for rich notifications
const getCategoryEmoji = (category: string): string => {
  const emojiMap: Record<string, string> = {
    birthday: '🎂',
    anniversary: '💕',
    holiday: '🎄',
    work: '💼',
    personal: '⭐',
    travel: '✈️',
    health: '💪',
    education: '📚',
    entertainment: '🎬',
    sports: '🏆',
    finance: '💰',
    shopping: '🛍️',
    food: '🍕',
    music: '🎵',
    other: '📌',
  };
  return emojiMap[category.toLowerCase()] || '🔔';
};

// Netflix/Zomato style notification messages
const getNotificationContent = (event: Event): { title: string; body: string } => {
  const emoji = getCategoryEmoji(event.category);
  const eventTitle = event.title;

  // Engaging titles based on category
  const categoryTitles: Record<string, string[]> = {
    birthday: ['🎉 Party Time!', '🎂 Don\'t Forget!', '🥳 Celebration Alert!'],
    anniversary: ['💕 Love is in the Air!', '💝 Special Day Coming!', '❤️ Remember This!'],
    holiday: ['🎄 Holiday Vibes!', '🎊 Festive Alert!', '✨ Celebration Time!'],
    work: ['💼 Heads Up!', '📊 Work Reminder', '⚡ Don\'t Miss This!'],
    travel: ['✈️ Adventure Awaits!', '🌍 Trip Alert!', '🧳 Pack Your Bags!'],
    entertainment: ['🎬 Show Time!', '🍿 Entertainment Alert!', '🎭 Don\'t Miss Out!'],
    sports: ['🏆 Game On!', '⚽ Match Day!', '🎯 Sports Alert!'],
  };

  const titles = categoryTitles[event.category.toLowerCase()] || ['🔔 Reminder', '⏰ Don\'t Forget!', '📌 Coming Up!'];
  const randomTitle = titles[Math.floor(Math.random() * titles.length)];

  // Dynamic body messages based on reminder type
  let body: string;
  switch (event.reminder) {
    case 'same_day':
      const sameDayMessages = [
        `${emoji} ${eventTitle} is TODAY! Let's go! 🚀`,
        `${emoji} It's happening NOW - ${eventTitle}!`,
        `${emoji} TODAY's the day for ${eventTitle}! ✨`,
        `${emoji} ${eventTitle} starts today! Don't miss it!`,
      ];
      body = sameDayMessages[Math.floor(Math.random() * sameDayMessages.length)];
      break;
    case '1_day':
      const oneDayMessages = [
        `${emoji} ${eventTitle} is TOMORROW! Get ready! 💫`,
        `${emoji} Just 1 day until ${eventTitle}! Excited? 🎯`,
        `${emoji} Tomorrow is ${eventTitle}! Almost there! ⏰`,
      ];
      body = oneDayMessages[Math.floor(Math.random() * oneDayMessages.length)];
      break;
    case '3_days':
      const threeDayMessages = [
        `${emoji} ${eventTitle} in 3 days! Mark your calendar! 📅`,
        `${emoji} Only 3 days left until ${eventTitle}! 🔥`,
        `${emoji} Countdown: 3 days to ${eventTitle}! ⏳`,
      ];
      body = threeDayMessages[Math.floor(Math.random() * threeDayMessages.length)];
      break;
    case '1_week':
      const oneWeekMessages = [
        `${emoji} ${eventTitle} is next week! Plan ahead! 📋`,
        `${emoji} 1 week until ${eventTitle}! Time flies! 🦋`,
        `${emoji} Just 7 days to go for ${eventTitle}! 🌟`,
      ];
      body = oneWeekMessages[Math.floor(Math.random() * oneWeekMessages.length)];
      break;
    default:
      body = `${emoji} ${eventTitle} is coming up!`;
  }

  return { title: randomTitle, body };
};

// Get countdown notification content (5 min / 1 min warnings)
const getCountdownNotificationContent = (event: Event, minutesLeft: number): { title: string; body: string } => {
  const emoji = getCategoryEmoji(event.category);
  const eventTitle = event.title;

  if (minutesLeft === 5) {
    return {
      title: '⏰ 5 Minutes Left!',
      body: `${emoji} "${eventTitle}" is starting in just 5 minutes! Get ready! 🔥`,
    };
  } else if (minutesLeft === 1) {
    return {
      title: '🚨 Final Minute!',
      body: `${emoji} "${eventTitle}" is about to start! 60 seconds to go! ⚡`,
    };
  }

  return {
    title: '⏰ Countdown Alert',
    body: `${emoji} "${eventTitle}" is starting soon!`,
  };
};

// Schedule countdown notifications (5 min and 1 min before event)
const scheduleCountdownNotifications = async (event: Event): Promise<string[]> => {
  const notificationIds: string[] = [];

  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return notificationIds;

    const eventDate = new Date(event.date);
    const now = new Date();

    // Schedule 5-minute warning
    const fiveMinBefore = new Date(eventDate.getTime() - 5 * 60 * 1000);
    if (fiveMinBefore > now) {
      const content5min = getCountdownNotificationContent(event, 5);
      const id5min = await Notifications.scheduleNotificationAsync({
        content: {
          title: content5min.title,
          body: content5min.body,
          data: { eventId: event.id, type: 'countdown_5min' },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fiveMinBefore,
        },
      });
      notificationIds.push(id5min);
    }

    // Schedule 1-minute warning
    const oneMinBefore = new Date(eventDate.getTime() - 1 * 60 * 1000);
    if (oneMinBefore > now) {
      const content1min = getCountdownNotificationContent(event, 1);
      const id1min = await Notifications.scheduleNotificationAsync({
        content: {
          title: content1min.title,
          body: content1min.body,
          data: { eventId: event.id, type: 'countdown_1min' },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: oneMinBefore,
        },
      });
      notificationIds.push(id1min);
    }

  } catch (error) {
    console.log('Error scheduling countdown notifications:', error);
  }

  return notificationIds;
};

const scheduleNotification = async (event: Event): Promise<string | undefined> => {
  if (event.reminder === 'none') {
    // Still schedule countdown notifications even if no main reminder is set
    await scheduleCountdownNotifications(event);
    return undefined;
  }

  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permissions not granted');
      return undefined;
    }

    const eventDate = new Date(event.date);
    const reminderOffset = getReminderOffset(event.reminder);
    const notificationDate = new Date(eventDate.getTime() - reminderOffset);

    // Keep the event's time for same_day reminders, use 9 AM for advance reminders
    // This way "1 day before" notifies at 9 AM, but "same day" notifies at the event time
    if (event.reminder !== 'same_day') {
      notificationDate.setHours(9, 0, 0, 0);
    }

    if (notificationDate <= new Date()) {
      console.log('Notification date is in the past');
      // Still schedule countdown notifications
      await scheduleCountdownNotifications(event);
      return undefined;
    }

    const { title, body } = getNotificationContent(event);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { eventId: event.id },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationDate,
      },
    });

    // Also schedule the countdown notifications (5 min & 1 min)
    await scheduleCountdownNotifications(event);

    return notificationId;
  } catch (error) {
    console.log('Error scheduling notification:', error);
    return undefined;
  }
};


const cancelNotification = async (notificationId?: string) => {
  if (notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.log('Error canceling notification:', error);
    }
  }
};

export const EventsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('date_asc');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const processRecurringEvents = async (loadedEvents: Event[]): Promise<Event[]> => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const processedEvents: Event[] = [];

    for (const event of loadedEvents) {
      if (event.recurrence === 'none') {
        processedEvents.push(event);
        continue;
      }

      const eventDate = new Date(event.date);
      eventDate.setHours(0, 0, 0, 0);

      if (eventDate < now) {
        const nextDate = getNextRecurrence(event.date, event.recurrence);
        if (nextDate) {
          if (event.notificationId) {
            await cancelNotification(event.notificationId);
          }

          const eventWithNewDate: Event = { ...event, date: nextDate };
          delete eventWithNewDate.notificationId;
          const newNotificationId = await scheduleNotification(eventWithNewDate);
          if (newNotificationId) {
            eventWithNewDate.notificationId = newNotificationId;
          }

          processedEvents.push(eventWithNewDate);
        } else {
          processedEvents.push(event);
        }
      } else {
        processedEvents.push(event);
      }
    }

    return processedEvents;
  };

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const migratedEvents = parsed.map((event: any) => ({
          ...event,
          category: event.category || 'other',
          recurrence: event.recurrence || 'none',
          reminder: event.reminder || 'none',
          isPinned: event.isPinned || false,
        }));

        const processedEvents = await processRecurringEvents(migratedEvents);

        if (JSON.stringify(migratedEvents) !== JSON.stringify(processedEvents)) {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(processedEvents));
        }

        setEvents(processedEvents.sort((a: Event, b: Event) =>
          new Date(a.date).getTime() - new Date(b.date).getTime()
        ));
      }
    } catch (error) {
      console.log('Error loading events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveEvents = async (newEvents: Event[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newEvents));
    } catch (error) {
      console.log('Error saving events:', error);
    }
  };

  const addEvent = async (eventData: Omit<Event, 'id' | 'createdAt'>) => {
    const newEvent: Event = {
      ...eventData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const notificationId = await scheduleNotification(newEvent);
    if (notificationId) {
      newEvent.notificationId = notificationId;
    }

    const newEvents = [...events, newEvent].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    setEvents(newEvents);
    await saveEvents(newEvents);
  };

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    const existingEvent = events.find(e => e.id === id);
    if (!existingEvent) return;

    const needsReschedule = updates.date !== undefined || updates.reminder !== undefined;
    const mergedEvent = { ...existingEvent, ...updates } as Event;

    let notificationId = existingEvent.notificationId;

    if (needsReschedule) {
      if (existingEvent.notificationId) {
        await cancelNotification(existingEvent.notificationId);
      }
      notificationId = await scheduleNotification(mergedEvent);
    }

    const newEvents = events.map(e =>
      e.id === id ? { ...mergedEvent, notificationId } : e
    );
    setEvents(newEvents);
    await saveEvents(newEvents);
  };

  const deleteEvent = async (id: string) => {
    const event = events.find(e => e.id === id);
    if (event?.notificationId) {
      await cancelNotification(event.notificationId);
    }

    const newEvents = events.filter(e => e.id !== id);
    setEvents(newEvents);
    await saveEvents(newEvents);
  };

  const getEvent = (id: string) => {
    return events.find(e => e.id === id);
  };

  const sortEvents = (eventsToSort: Event[]): Event[] => {
    return [...eventsToSort].sort((a, b) => {
      switch (sortOption) {
        case 'date_asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'date_desc':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'name_asc':
          return a.title.localeCompare(b.title);
        case 'name_desc':
          return b.title.localeCompare(a.title);
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });
  };

  const filteredEvents = sortEvents(
    events.filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !categoryFilter || event.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
  );

  return (
    <EventsContext.Provider value={{
      events,
      addEvent,
      updateEvent,
      deleteEvent,
      getEvent,
      searchQuery,
      setSearchQuery,
      sortOption,
      setSortOption,
      filteredEvents,
      categoryFilter,
      setCategoryFilter,
      isLoading,
    }}>
      {children}
    </EventsContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventsContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventsProvider');
  }
  return context;
};
