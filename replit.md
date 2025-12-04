# Aesthetic Countdown

A beautiful, minimal countdown app built with Expo and React Native.

## Overview

**Aesthetic Countdown** is a mobile-first countdown application that lets users create, view, and share beautiful countdown timers for important events like birthdays, exams, vacations, and goals. The app features a modern dark/light theme, smooth animations, and a shareable countdown screenshot feature that makes it perfect for social media sharing.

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
    index.tsx       # Home screen - countdown list
    add.tsx         # Add new event screen
    settings.tsx    # Settings screen
  event/
    [id].tsx        # Event detail screen (modal)
  _layout.tsx       # Root layout with providers

components/
  CountdownCard.tsx     # Event card component
  PrimaryButton.tsx     # Styled button component
  FloatingAddButton.tsx # FAB for adding events
  EmptyState.tsx        # Empty list state
  ThemedText.tsx        # Themed text component

context/
  ThemeContext.tsx      # Theme provider (light/dark)
  EventsContext.tsx     # Events state management

utils/
  dateUtils.ts          # Date calculation helpers
```

## Key Features

1. **Home Screen** - Displays all countdown events as animated cards showing days left
2. **Add Event** - Create new countdowns with title, date, and optional photo
3. **Event Details** - Full-screen animated countdown with share functionality
4. **Settings** - Toggle dark/light mode
5. **Share Feature** - Capture and share countdown screenshots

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

## Recent Changes

- December 2024: Initial app creation with all core features
  - Home screen with countdown card list
  - Add event screen with date picker and image upload
  - Event detail screen with animated countdown and share
  - Settings with theme toggle
  - Bottom tab navigation
