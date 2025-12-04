# Aesthetic Countdown

A beautiful, feature-rich countdown app built with Expo and React Native.

## Overview

**Aesthetic Countdown** is a mobile-first countdown application that lets users create, view, and share beautiful countdown timers for important events. The app features a modern dark/light theme, smooth animations, categories with custom colors, recurring events, and a shareable countdown screenshot feature.

## Tech Stack

- **Expo** - React Native framework
- **React Navigation** - Bottom tabs + Stack navigation
- **Moti** - Smooth animations powered by React Native Reanimated
- **AsyncStorage** - Local data persistence
- **Expo Image Picker** - Optional event photos
- **React Native View Shot** - Screenshot capture for sharing
- **Expo Sharing** - Native share functionality

## Project Structure

```
app/
  (tabs)/           # Tab navigation screens
    _layout.tsx     # Tab layout configuration
    index.tsx       # Home screen - countdown list with search & filter
    add.tsx         # Add new event screen with categories & colors
    settings.tsx    # Settings screen
  event/
    [id].tsx        # Event detail screen with confetti celebration

components/
  CountdownCard.tsx     # Event card with category color stripe
  PrimaryButton.tsx     # Styled button component
  FloatingAddButton.tsx # FAB for adding events
  EmptyState.tsx        # Empty list state
  ThemedText.tsx        # Themed text component
  SearchBar.tsx         # Search input component
  SortFilter.tsx        # Sort and category filter chips
  Confetti.tsx          # Celebration animation

context/
  ThemeContext.tsx      # Theme provider (light/dark)
  EventsContext.tsx     # Events state with search, sort, filter

utils/
  dateUtils.ts          # Date calculation helpers
  categories.ts         # Category definitions and colors
```

## Key Features

### Core Features
1. **Home Screen** - Displays countdown events with search and category filters
2. **Add Event** - Create countdowns with:
   - Event title
   - Date selection
   - Category selection (Birthday, Vacation, Exam, Work, Goal, Holiday, Wedding, Concert, Other)
   - Custom color picker
   - Recurrence options (One-time, Yearly, Monthly, Weekly)
   - Reminder settings
   - Optional event photo
3. **Event Details** - Full-screen animated countdown with share functionality
4. **Settings** - Toggle dark/light mode
5. **Share Feature** - Capture and share countdown screenshots

### New Features (December 2024)
- **Event Categories** - 9 preset categories with unique emojis and colors
- **Custom Colors** - 15 color options to personalize each event
- **Recurring Events** - Support for yearly, monthly, and weekly repeating events
- **Search & Sort** - Find events by name, sort by date/name/created
- **Category Filter** - Filter events by category type
- **Confetti Celebration** - Animated confetti when events arrive
- **Real-time Countdown** - Hours/minutes/seconds display for events within 24 hours
- **Reminders** - Set reminder preferences (on the day, 1 day, 3 days, 1 week before)

## Running the App

The app runs on port 5000 with:
```bash
npx expo start --web --port 5000
```

## User Preferences

- Default theme: Dark mode
- Primary accent color: Lime green (#C4F042)
- Animations: Enabled throughout the app
- Data persistence: Local storage via AsyncStorage

## Categories

| Category | Emoji | Color |
|----------|-------|-------|
| Birthday | 🎂 | #FF6B9D |
| Vacation | 🏖️ | #00D4AA |
| Exam | 📚 | #6366F1 |
| Work | 💼 | #F59E0B |
| Goal | 🎯 | #10B981 |
| Holiday | 🎄 | #EF4444 |
| Wedding | 💒 | #EC4899 |
| Concert | 🎵 | #8B5CF6 |
| Other | 📅 | #6B7280 |

## Recent Changes

- December 2024: Added all new features
  - Event categories with emoji and colors
  - Custom color picker for events
  - Recurring events support
  - Search bar for finding events
  - Sort options (date, name, created)
  - Category filter chips
  - Confetti celebration animation
  - Real-time countdown for same-day events
  - Reminder settings
  - Color stripe on countdown cards
  - Category badges in event details
