# Dailer - Quick Start Guide

## 🚀 Start Development in 3 Steps

### Step 1: Open Terminal
Navigate to the Dailer directory:
```bash
cd Dailer
```

### Step 2: Start the App
Run the following command:
```bash
npm run android
```

This will:
- Start the Expo development server
- Automatically build and deploy to your Pixel 7 emulator
- Enable hot reload for instant updates

### Step 3: Login
When the app appears on your emulator:
- Enter password: **`password123`**
- Click "Login"
- You're in! 🎉

## 🔄 Hot Reload in Action

After the app starts, you can:
1. Edit any file in the `app/` or `components/` directories
2. Save the file (Ctrl+S)
3. Watch the changes appear on your emulator instantly!

**Example**: Try editing `app/login.tsx` and change the title from "Dailer" to something else. Save and watch it update!

## 📁 Key Files to Know

| File | Purpose |
|------|---------|
| `app/login.tsx` | Login screen with password validation |
| `app/_layout.tsx` | Navigation setup (login is the entry point) |
| `app/(tabs)/` | Main app screens after login |
| `app.json` | App configuration (API 33, Android 13.0) |

## 🛠️ Useful Commands

```bash
npm start              # Start dev server (then press 'a' for Android)
npm run android        # Direct start on Android
npm run reset-project  # Reset to default state if something breaks
npm run lint          # Check code quality
```

## 🎯 What's Configured

✅ React Native with Expo  
✅ Android API 33 (Android 13.0)  
✅ Pixel 7 emulator support  
✅ Hot reload enabled  
✅ TypeScript support  
✅ Login screen with static password  
✅ Navigation setup  

## 📝 Login Details

- **Username**: Not required (password only)
- **Password**: `password123`
- **Hint**: Displayed on login screen for development

## 🐛 Troubleshooting

**App won't start?**
- Make sure Pixel 7 emulator is running in Android Studio
- Try: `npm run reset-project` then `npm run android`

**Hot reload not working?**
- Press `r` in the terminal to manually reload
- Or restart with `npm run android`

**Build errors?**
- Clear and reinstall: `rm -rf node_modules && npm install`

## 📚 Next Steps

1. ✅ App is ready to run
2. 🔐 Login system is working
3. 🎨 Customize the login screen in `app/login.tsx`
4. 📱 Add more screens in `app/` directory
5. 🚀 Build your features!

---

**Happy coding! 🚀**

