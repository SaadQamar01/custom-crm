# Dailer - React Native App Setup Guide

## Project Overview
- **App Name**: Dailer
- **Framework**: React Native with Expo
- **Target**: Android API 33 (Android 13.0)
- **Emulator**: Android Studio Pixel 7
- **Development Mode**: Hot Reload enabled

## Login Credentials
- **Password**: `password123`

## Prerequisites
Make sure you have the following installed:
1. Node.js (v18 or higher)
2. npm or yarn
3. Android Studio with Pixel 7 emulator configured
4. Expo CLI (will be installed via npm)

## Getting Started

### 1. Navigate to the Project Directory
```bash
cd Dailer
```

### 2. Start the Development Server
To run the app on Android with hot reload:
```bash
npm run android
```

This command will:
- Start the Expo development server
- Automatically build and deploy to your Pixel 7 emulator
- Enable hot reload for instant updates when you save code

### 3. Alternative: Manual Start
If you prefer to start the server separately:
```bash
npm start
```

Then press `a` in the terminal to run on Android.

## Hot Reload / Fast Refresh
The app is configured with Expo's Fast Refresh, which means:
- **Automatic Updates**: When you save a file, changes appear on the emulator within seconds
- **State Preservation**: Your app state is preserved during most edits
- **No Manual Rebuild**: You don't need to rebuild or restart the app

### How to Use Hot Reload:
1. Make changes to any `.tsx` or `.ts` file
2. Save the file (Ctrl+S or Cmd+S)
3. The app will automatically update on the emulator

## Project Structure
```
Dailer/
├── app/
│   ├── _layout.tsx          # Root navigation layout
│   ├── login.tsx            # Login screen (entry point)
│   ├── (tabs)/              # Main app screens
│   └── modal.tsx            # Modal screen
├── components/              # Reusable components
├── constants/               # App constants
├── hooks/                   # Custom React hooks
├── assets/                  # Images and icons
└── package.json             # Dependencies
```

## Login Screen Details
- **Location**: `app/login.tsx`
- **Features**:
  - Password input field (masked)
  - Static password validation
  - Error alerts for incorrect password
  - Loading state during login
  - Keyboard handling for better UX
  - Hint showing the password (for development)

## Testing the Login
1. Start the app with `npm run android`
2. Enter the password: `password123`
3. Click "Login" button
4. You should be redirected to the main app (tabs screen)

## Troubleshooting

### App Won't Start
- Make sure the Pixel 7 emulator is running
- Check that Android Studio is properly configured
- Try clearing the cache: `npm run reset-project`

### Hot Reload Not Working
- Check that the development server is running
- Try pressing `r` in the terminal to manually reload
- Restart the development server

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Expo cache: `expo start --clear`

## Next Steps
After successful login, you can:
1. Modify the login screen in `app/login.tsx`
2. Add new screens in the `app/` directory
3. Create reusable components in `components/`
4. Add navigation routes as needed

## Useful Commands
```bash
npm start              # Start development server
npm run android        # Start on Android emulator
npm run ios           # Start on iOS simulator (macOS only)
npm run web           # Start web version
npm run lint          # Run ESLint
npm run reset-project # Reset project to default state
```

## Notes
- The app uses Expo Router for navigation
- TypeScript is configured for type safety
- The app is set to API 33 (Android 13.0) as requested
- Hot reload is enabled by default with Expo

