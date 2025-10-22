# Dailer - Development Tips & Best Practices

## 🔥 Hot Reload Tips

### What Triggers Hot Reload?
- ✅ Editing component JSX/TSX
- ✅ Changing styles
- ✅ Modifying state logic
- ✅ Updating imports
- ⚠️ ❌ Changing app.json (requires rebuild)
- ⚠️ ❌ Adding new dependencies (requires rebuild)

### Manual Reload
If hot reload doesn't work:
1. Press `r` in the terminal to reload
2. Press `R` to hard reload
3. Press `m` to toggle menu

## 📱 Emulator Tips

### Pixel 7 Emulator Controls
- **Home**: Press `Home` key or click home button
- **Back**: Press `Esc` key
- **Recent Apps**: Press `Shift+Esc`
- **Volume**: Use `+` and `-` keys
- **Power**: Press `Power` key

### Performance Tips
- Close other apps on your computer
- Allocate enough RAM to the emulator (4GB+ recommended)
- Use hardware acceleration if available

## 🎨 Customizing the Login Screen

### Change the Title
Edit `app/login.tsx` line 49:
```tsx
<Text style={styles.title}>Your App Name</Text>
```

### Change the Password
Edit `app/login.tsx` line 14:
```tsx
const CORRECT_PASSWORD = 'your_new_password';
```

### Change Colors
Edit the styles at the bottom of `app/login.tsx`:
```tsx
title: {
  color: '#007AFF', // Change this color
}
```

### Add a Logo
Add an image import and display it:
```tsx
import { Image } from 'react-native';

// In the JSX:
<Image 
  source={require('../assets/images/icon.png')} 
  style={{ width: 100, height: 100, marginBottom: 20 }}
/>
```

## 🚀 Adding New Screens

### Create a New Screen
1. Create a new file in `app/` directory, e.g., `app/dashboard.tsx`
2. Add navigation in `app/_layout.tsx`:
```tsx
<Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
```
3. Navigate to it from login:
```tsx
router.replace('/dashboard');
```

### Create a New Tab
1. Add a new file in `app/(tabs)/`, e.g., `app/(tabs)/settings.tsx`
2. Update `app/(tabs)/_layout.tsx` to include the new tab

## 🔐 Security Notes

### For Development Only
- The hint showing the password is for development
- Remove it before production:
```tsx
// Remove or comment out this line:
<Text style={styles.hint}>Password: password123</Text>
```

### For Production
- Implement proper authentication
- Use secure token storage
- Add backend validation
- Never hardcode passwords

## 📊 Debugging

### View Console Logs
Logs appear in the terminal where you ran `npm run android`

### Add Debug Logs
```tsx
console.log('Debug message:', variable);
```

### React DevTools
Press `j` in the terminal to open React DevTools

## 🐛 Common Issues & Solutions

### Issue: "Cannot find module"
**Solution**: Make sure the file path is correct and the file exists

### Issue: "Unexpected token"
**Solution**: Check for syntax errors, especially in JSX

### Issue: App crashes on startup
**Solution**: 
1. Check the terminal for error messages
2. Try `npm run reset-project`
3. Clear emulator data and restart

### Issue: Keyboard doesn't appear
**Solution**: This is normal on emulator. Use keyboard shortcuts instead

## 📚 Useful Resources

- [React Native Docs](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router Guide](https://docs.expo.dev/routing/introduction/)
- [React Native Components](https://reactnative.dev/docs/components-and-apis)

## 💡 Pro Tips

1. **Use TypeScript**: It catches errors before runtime
2. **Keep Components Small**: Easier to debug and reuse
3. **Use Meaningful Names**: Makes code easier to understand
4. **Test on Device**: Emulator behavior may differ from real devices
5. **Version Control**: Commit frequently with clear messages

## 🎯 Next Development Steps

1. ✅ Login screen is working
2. 📱 Customize the login UI
3. 🔐 Add more authentication logic
4. 📊 Create dashboard/home screen
5. 🎨 Add navigation between screens
6. 💾 Implement data persistence
7. 🚀 Deploy to production

---

**Happy developing! 🚀**

