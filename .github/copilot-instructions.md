<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Expense Tracker App - Project Guidelines

## Project Overview
This is a React Native Expo app for personal expense tracking using local storage (AsyncStorage). No authentication or backend required.

## Tech Stack
- React Native with Expo
- TypeScript
- React Navigation for routing
- AsyncStorage for local data persistence
- Android-focused (can run on iOS/web with Expo)

## Project Structure
```
src/
  ├── screens/      # Screen components
  ├── types/        # TypeScript interfaces
  └── utils/        # Utility functions (storage, helpers)
```

## Development Guidelines
- Use TypeScript for all new files
- Follow React Native best practices
- Keep components functional with hooks
- Use AsyncStorage for all data persistence
- No backend/API calls needed - everything is local

## Running the App
- `npm start` - Start Expo dev server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS (requires macOS)
- `npm run web` - Run in web browser
