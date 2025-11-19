# Custom CRM - React Native CLI

This project has been converted from Expo to React Native CLI.

## Prerequisites

- Node.js >= 18
- React Native development environment set up (https://reactnative.dev/docs/environment-setup)
- For iOS: Xcode, CocoaPods
- For Android: Android Studio, Android SDK

## Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS (macOS only):
```bash
cd ios
pod install
cd ..
```

3. Configure the API URL:
   - Edit `services/api.ts` and `services/twilio.ts`
   - Update the `API_URL` constant to point to your backend server

## Running the App

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Start Metro Bundler (if needed separately)
```bash
npm start
```

## Project Structure

```
custom-crm/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── DialerScreen.tsx
│   │   ├── LeadsScreen.tsx
│   │   └── RecentScreen.tsx
│   └── navigation/
│       └── types.ts
├── components/
│   └── ui/
│       └── icon.tsx (replaces Expo IconSymbol)
├── services/
│   ├── api.ts
│   └── twilio.ts
├── App.tsx (main entry point with navigation)
└── index.js (root entry)
```

## Key Changes from Expo

1. **Navigation**: Replaced `expo-router` with `@react-navigation/native` and `@react-navigation/native-stack`
2. **Icons**: Replaced `expo-symbols` with `react-native-vector-icons`
3. **Status Bar**: Using React Native's built-in `StatusBar` instead of `expo-status-bar`
4. **Environment Variables**: Removed Expo-specific environment variables
5. **Entry Point**: Created `index.js` and `App.tsx` as entry points
6. **Configuration**: Added `metro.config.js`, `babel.config.js`, and `react-native.config.js`

## Icon Library

The app now uses `react-native-vector-icons` (Ionicons) instead of SF Symbols. The icon mapping is handled in `components/ui/icon.tsx`.

## Additional Setup Required

### iOS
After running `pod install`, you may need to configure:
- App permissions in `Info.plist` (microphone, etc.)
- App icons and splash screens

### Android
Configure in `android/app/src/main/AndroidManifest.xml`:
- App permissions (RECORD_AUDIO, INTERNET, etc.)
- App icons and splash screens

## Linking Native Assets

To link icon fonts (if not auto-linked):
```bash
npx react-native-asset
```

## Troubleshooting

1. **Metro Bundler Issues**: Clear cache with `npm start -- --reset-cache`
2. **iOS Build Issues**: Clean build folder in Xcode or run `cd ios && pod deintegrate && pod install`
3. **Android Build Issues**: Clean with `cd android && ./gradlew clean`

## Login Credentials

- Password: `password123`

## Notes

- The native iOS and Android folders need to be generated. Run:
  ```bash
  npx react-native init DailerCLI --version 0.73.2
  ```
  Then copy the `ios` and `android` folders to this project.

- Make sure to configure native dependencies for `@twilio/voice-sdk` if using voice calling features.

