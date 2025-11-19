# API Setup for iPhone Testing

## Problem
The app works in browser but fails on iPhone because the API URLs were set to `localhost` or old IP addresses that your iPhone cannot reach.

## Solution Applied
Updated API URLs to use your Mac's local IP: **192.168.100.153**

## Files Updated
- `services/api.ts` - Updated default API_URL
- `services/twilio.ts` - Updated default API_URL

## Steps to Make It Work

### 1. Ensure Backend Server is Running
Make sure your backend server is running on port 5000:
```bash
# Check if server is running
curl http://192.168.100.153:5000/active-numbers
```

### 2. Check Network Connection
- **Important**: Your iPhone MUST be on the same Wi-Fi network as your Mac
- Both devices should be connected to the same local network
- Your Mac's firewall should allow incoming connections on port 5000

### 3. Allow Firewall Access (if needed)
If the connection still fails, you may need to allow incoming connections:
```bash
# Check if port 5000 is accessible
lsof -i :5000
```

### 4. Rebuild Your App
After the changes, rebuild and redeploy to your iPhone:
```bash
# Clean build
cd ios
rm -rf build
pod install
cd ..

# Rebuild and deploy to iPhone
npm run ios
```

## Alternative: Use ngrok for Public URL

If you can't get local network to work, use ngrok to expose your backend:

1. Install ngrok:
```bash
brew install ngrok
```

2. Start ngrok tunnel:
```bash
ngrok http 5000
```

3. Create `.env` file with ngrok URL:
```bash
# .env
EXPO_PUBLIC_API_URL=https://your-ngrok-url.ngrok.io
```

4. Rebuild the app

## Testing the Connection

### From your Mac (should work):
```bash
curl http://192.168.100.153:5000/active-numbers
```

### From your iPhone (open Safari):
Navigate to: `http://192.168.100.153:5000/active-numbers`

If you see JSON data, the connection works!

## Common Issues

1. **"Failed to load numbers"** - Backend server not running or not accessible
2. **Timeout errors** - iPhone not on same Wi-Fi or firewall blocking
3. **Connection refused** - Wrong IP address or port

## Current Configuration
- API URL: `http://192.168.100.153:5000`
- Endpoints:
  - `/active-numbers` - Fetch available phone numbers
  - `/token` - Get Twilio access token
  - `/sms` - Send SMS
  - `/call-history` - Get call history


