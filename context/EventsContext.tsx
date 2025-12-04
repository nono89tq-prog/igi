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

const scheduleNotification = async (event: Event): Promise<string | undefined> => {
  if (event.reminder === 'none') return undefined;

  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permissions not granted');
      return undefined;
    }

    const eventDate = new Date(event.date);
    const reminderOffset = getReminderOffset(event.reminder);
    const notificationDate = new Date(eventDate.getTime() - reminderOffset);

    if (notificationDate <= new Date()) {
      console.log('Notification date is in the past');
      return undefined;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${event.title} is coming up!`,
        body: event.reminder === 'same_day' 
          ? `Today is the day!`
          : `Only ${event.reminder.replace('_', ' ')} left!`,
        data: { eventId: event.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationDate,
      },
    });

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
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const migratedEvents = parsed.map((event: any) => ({
          ...event,
          category: event.category || 'other',
          recurrence: event.recurrence || 'none',
          reminder: event.reminder || 'none',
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
