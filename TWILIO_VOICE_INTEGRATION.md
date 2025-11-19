# Twilio Voice React Native SDK Integration Guide

## Architecture Overview

This document explains the proper integration of Twilio Voice SDK for making voice calls in a React Native application.

## Integration Flow

### 1. Backend Setup

Your backend must provide a `/token` endpoint that generates Twilio Access Tokens:

```javascript
// Backend endpoint
app.get('/token', (req, res) => {
  const token = new AccessToken(
    twilioAccountSid,
    twilioApiKey,
    twilioApiSecret,
    { identity: 'user-identity' }
  );

  const voiceGrant = new VoiceGrant({
    outgoingApplicationSid: twilioAppSid,
    incomingAllow: true,
  });

  token.addGrant(voiceGrant);
  res.json({ token: token.toJwt() });
});
```

### 2. Frontend Integration

#### Step 1: Initialize Twilio Voice SDK

```typescript
import { initializeTwilio } from '../services/twilio';

// Initialize on component mount
const voice = await initializeTwilio();
```

**What happens:**
- Requests microphone permissions (Android runtime, iOS Info.plist)
- Fetches access token from `/token` endpoint
- Creates Voice SDK instance
- Registers the device with Twilio using the token

#### Step 2: Make a Call

```typescript
import { makeCall } from '../services/twilio';

await makeCall(fromNumber, toNumber, (callState) => {
  console.log('Call status:', callState.status);
  console.log('Duration:', callState.duration);
});
```

**What happens:**
1. Frontend calls `voice.connect(token, { params: { To, From } })`
2. Twilio SDK sends the call request to Twilio's servers
3. **Twilio automatically triggers your backend `/voice` endpoint**
4. Your `/voice` endpoint returns TwiML instructions
5. Call audio is routed through the React Native app

#### Step 3: Handle Call Events

The SDK automatically handles these events:
- `Ringing` - Call is ringing
- `Connected` - Call is answered
- `Disconnected` - Call ended
- `ConnectFailure` - Call failed
- `QualityWarnings` - Audio quality issues

### 3. Backend `/voice` Endpoint

**Important:** The frontend does NOT call this endpoint directly. Twilio calls it automatically.

```javascript
app.post('/voice', (req, res) => {
  const twiml = new VoiceResponse();
  const dial = twiml.dial({
    callerId: req.body.From,
  });
  dial.number(req.body.To);
  
  res.type('text/xml');
  res.send(twiml.toString());
});
```

## Key Differences from Previous Implementation

### ❌ Old (Incorrect) Way
```typescript
// Frontend directly calling /voice endpoint
const response = await fetch(`${API_URL}/voice`, {
  method: 'POST',
  body: JSON.stringify({ To, From })
});
```

**Problems:**
- No actual voice connection established
- No call audio routing to the app
- Just triggers backend, but no client-side voice handling

### ✅ New (Correct) Way
```typescript
// Frontend using Twilio Voice SDK
const call = await voice.connect(token, {
  params: { To, From }
});
```

**Benefits:**
- Real voice connection through Twilio SDK
- Call audio properly routed to the app
- Full call lifecycle management (events, quality monitoring)
- Twilio automatically handles backend `/voice` callback

## Audio Routing

The Twilio Voice React Native SDK handles audio routing automatically:
- **iOS**: Audio routes through earpiece by default, can switch to speaker
- **Android**: Audio routes through earpiece by default, can switch to speaker/bluetooth
- **Background calls**: Supported via UIBackgroundModes (iOS) and permissions (Android)

## Permissions

### iOS (Info.plist)
```xml
<key>NSMicrophoneUsageDescription</key>
<string>This app requires microphone access to make voice calls.</string>
<key>UIBackgroundModes</key>
<array>
  <string>audio</string>
  <string>voip</string>
</array>
```

### Android (AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
```

## Call Flow Diagram

```
┌─────────────┐                ┌─────────────┐                ┌─────────────┐
│             │   1. Get Token │             │                │             │
│  React      │───────────────>│  Backend    │                │   Twilio    │
│  Native App │<───────────────│  /token     │                │   Servers   │
│             │   2. Return    │             │                │             │
└─────────────┘      Token     └─────────────┘                └─────────────┘
       │                                                              │
       │  3. voice.connect(token, {To, From})                        │
       │─────────────────────────────────────────────────────────────>│
       │                                                              │
       │                              4. Twilio calls /voice          │
       │                              ┌───────────────────────────────┘
       │                              ▼                               
       │                       ┌─────────────┐                        
       │                       │  Backend    │                        
       │                       │  /voice     │                        
       │                       └─────────────┘                        
       │                              │                               
       │                              │ 5. Returns TwiML              
       │<─────────────────────────────┘                               
       │  6. Call Connected (Audio routed to app)                     
       │                                                              
```

## Implementation Files

- **`/services/twilio.ts`** - Twilio Voice SDK integration
- **`/src/screens/DialerScreen.tsx`** - UI for making calls
- **Backend `/token`** - Generates Twilio access tokens
- **Backend `/voice`** - TwiML response (called by Twilio automatically)

## Testing

1. **Test token generation:** Ensure `/token` endpoint returns valid tokens
2. **Test call initiation:** Call should show "Ringing..." status
3. **Test call connection:** Call should show "Connected" with duration counter
4. **Test call audio:** Verify you can hear and be heard
5. **Test call termination:** End call button should disconnect properly

## Troubleshooting

### No audio during call
- Check microphone permissions
- Verify iOS background modes are set
- Check device volume/mute settings

### Call doesn't connect
- Verify access token is valid and not expired
- Check `/voice` endpoint returns proper TwiML
- Verify Twilio credentials and phone numbers

### SDK initialization fails
- Check network connectivity
- Verify API_URL points to correct backend
- Check Twilio account status and credits

## Additional Resources

- [Twilio Voice React Native SDK Documentation](https://www.twilio.com/docs/voice/sdks/react-native)
- [Twilio Access Tokens](https://www.twilio.com/docs/iam/access-tokens)
- [TwiML Voice Reference](https://www.twilio.com/docs/voice/twiml)

