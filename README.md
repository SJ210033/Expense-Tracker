# Expense Tracker

A personal expense tracking mobile app built with React Native and Expo. Track your expenses locally on your device with no login required.

## Features

- 📱 Android mobile app (iOS and web compatible)
- 💾 Local storage using AsyncStorage
- 🎯 Simple and intuitive interface
- 🔒 No authentication required - personal use only
- 📊 Track expenses with categories and dates
- 💵 Separate cash and bank balance tracking
- 📅 Calendar view for expense tracking
- 🌓 Light and dark theme support (default: dark)
- 💰 Real-time balance updates
- 📈 Expense categorization (Food, Transport, Shopping, Bills, etc.)
- 📤 **Export/Import backup functionality** - Keep your data safe
- 🔄 **Data persistence** - Backup and restore across app reinstalls

## Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **React Navigation** - Navigation library
- **AsyncStorage** - Local data persistence

## Project Structure

```
src/
  ├── screens/           # Screen components
  │   ├── HomeScreen.tsx           # Tab navigator container
  │   ├── ExistingAmountScreen.tsx # Balance management (cash/bank)
  │   ├── ExpenseTrackScreen.tsx   # Calendar view & expense list
  │   ├── AddExpenseScreen.tsx     # Add new expense form
  │   └── SettingsScreen.tsx       # Theme settings
  ├── context/           # React contexts
  │   └── ThemeContext.tsx         # Theme provider (light/dark)
  ├── types/             # TypeScript interfaces
  │   └── index.ts                 # All type definitions
  └── utils/             # Utility functions
      ├── storage.ts               # AsyncStorage service
      ├── backupService.ts         # Export/Import backup functionality
      └── theme.ts                 # Theme color definitions
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your Android device (for testing)
- Android Studio (for Android emulator)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the Expo development server:
```bash
npm start
```

3. Run on Android:
```bash
npm run android
```

Or scan the QR code with Expo Go app on your phone.

## Available Scripts

- `npm start` - Start Expo dev server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS (requires macOS)
- `npm run web` - Run in web browser

## App Structure

### Three Main Tabs:

1. **Balance (Existing Amount)**
   - View total balance
   - Separate cash and bank amounts
   - Edit balance anytime

2. **Expenses (Expense Track Sheet)**
   - Calendar view with marked expense dates
   - Filter expenses by date
   - View all expenses with payment type
   - Delete expenses
   - Quick add button

3. **Settings**
   - Toggle between light and dark themes
   - **Export Backup**: Save all your data to a JSON file
   - **Import Backup**: Restore data from a backup file
   - App information

### Features:

- **Cash/Bank Tracking**: Each expense deducts from either cash or bank balance
- **Theme Support**: Light and dark modes (defaults to dark on first launch)
- **Calendar View**: Visual representation of expenses on calendar
- **Categories**: Predefined categories (Food, Transport, Shopping, Bills, Entertainment, Health, Other)
- **Real-time Updates**: Balance updates automatically when expenses are added/deleted
- **Backup & Restore**: Export your data as JSON and import it back after reinstalling

## Backup Feature

### Export Data
1. Go to Settings tab
2. Tap "Export Backup" 
3. Choose where to save the backup file
4. Your data is saved as a JSON file with timestamp

### Import Data
1. Go to Settings tab
2. Tap "Import Backup"
3. Select your backup JSON file or paste the JSON content
4. Confirm to restore all data

**Note**: Importing will replace all current data. Make sure to export a current backup first if needed.

### Backup File Format
The backup includes:
- All expenses with categories and dates
- Cash and bank balance
- Theme preference
- Export timestamp and version

## Storage

All data is stored locally on your device using AsyncStorage. No backend or cloud storage is used.

## Contributing

This is a personal project. Feel free to fork and customize for your needs.

## License

MIT
