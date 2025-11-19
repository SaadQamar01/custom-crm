# Twilio Voice SDK - Quick Usage Guide

## Basic Usage in Your App

### 1. Import the Twilio Service

```typescript
import { 
  initializeTwilio, 
  makeCall, 
  endCall, 
  cleanupTwilio,
  CallState 
} from '../services/twilio';
```

### 2. Initialize on Component Mount

```typescript
useEffect(() => {
  const initialize = async () => {
    try {
      await initializeTwilio();
      console.log('Twilio ready');
    } catch (error) {
      console.error('Failed to initialize Twilio:', error);
    }
  };

  initialize();

  // Cleanup on unmount
  return () => {
    cleanupTwilio();
  };
}, []);
```

### 3. Make a Call

```typescript
const [callState, setCallState] = useState<CallState>({ 
  status: 'idle', 
  duration: 0 
});

const handleMakeCall = async () => {
  const fromNumber = '+1234567890'; // Your Twilio number
  const toNumber = '+0987654321';   // Destination number

  try {
    await makeCall(fromNumber, toNumber, (state) => {
      setCallState(state);
      
      // Handle different call states
      switch(state.status) {
        case 'connecting':
          console.log('Initiating call...');
          break;
        case 'ringing':
          console.log('Phone is ringing...');
          break;
        case 'connected':
          console.log(`Call connected! Duration: ${state.duration}s`);
          break;
        case 'disconnected':
          console.log('Call ended');
          break;
        case 'error':
          console.error('Call error:', state.error);
          break;
      }
    });
  } catch (error) {
    console.error('Failed to make call:', error);
  }
};
```

### 4. End a Call

```typescript
const handleEndCall = () => {
  endCall();
  setCallState({ status: 'idle', duration: 0 });
};
```

### 5. Display Call Status

```typescript
const renderCallStatus = () => {
  switch (callState.status) {
    case 'connecting':
      return <Text>Connecting...</Text>;
    case 'ringing':
      return <Text>Ringing...</Text>;
    case 'connected':
      return <Text>Connected - {formatDuration(callState.duration)}</Text>;
    case 'disconnected':
      return <Text>Call Ended</Text>;
    case 'error':
      return <Text>Error: {callState.error}</Text>;
    default:
      return null;
  }
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
```

## Complete Component Example

```typescript
import React, { useEffect, useState } from 'react';
import { View, Button, Text } from 'react-native';
import { initializeTwilio, makeCall, endCall, cleanupTwilio, CallState } from '../services/twilio';

export default function CallScreen() {
  const [callState, setCallState] = useState<CallState>({ status: 'idle', duration: 0 });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await initializeTwilio();
        setIsInitialized(true);
      } catch (error) {
        console.error('Initialization failed:', error);
      }
    };

    init();

    return () => {
      cleanupTwilio();
    };
  }, []);

  const handleCall = async () => {
    if (!isInitialized) {
      alert('Twilio not initialized');
      return;
    }

    try {
      await makeCall('+1234567890', '+0987654321', setCallState);
    } catch (error) {
      alert('Failed to make call');
    }
  };

  const handleEndCall = () => {
    endCall();
    setCallState({ status: 'idle', duration: 0 });
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Status: {callState.status}</Text>
      {callState.status === 'connected' && (
        <Text>Duration: {callState.duration}s</Text>
      )}
      
      {callState.status === 'idle' ? (
        <Button title="Make Call" onPress={handleCall} />
      ) : (
        <Button title="End Call" onPress={handleEndCall} color="red" />
      )}
    </View>
  );
}
```

## Call State Types

```typescript
type CallStatus = 'idle' | 'connecting' | 'ringing' | 'connected' | 'disconnected' | 'error';

interface CallState {
  status: CallStatus;
  duration: number;  // in seconds
  error?: string;    // only present when status is 'error'
}
```

## Important Notes

### ✅ Do's
- Always initialize Twilio before making calls
- Clean up on component unmount
- Handle all call states in your UI
- Request microphone permissions before initializing
- Use proper phone number format (E.164: +1234567890)

### ❌ Don'ts
- Don't call the `/voice` endpoint directly from frontend
- Don't forget to call `cleanupTwilio()` on unmount
- Don't make calls without checking initialization status
- Don't store sensitive tokens in frontend code

## Debugging

### Enable Verbose Logging

Check console logs for:
- "Twilio Voice SDK initialized and registered successfully"
- "Call initiated"
- "Call is ringing"
- "Call connected"
- "Call disconnected"

### Common Issues

**"Microphone permission not granted"**
- Check Android permissions in manifest
- Check iOS Info.plist settings
- Verify runtime permission request on Android

**"Failed to fetch token"**
- Check API_URL environment variable
- Verify backend `/token` endpoint is running
- Check network connectivity

**"Twilio Voice SDK not initialized"**
- Ensure `initializeTwilio()` is called before making calls
- Wait for initialization to complete before enabling call button

**No audio during call**
- Check device volume
- Verify microphone permissions
- Test with headphones
- Check iOS background modes settings

## Environment Variables

Create a `.env` file in your project root:

```bash
EXPO_PUBLIC_API_URL=http://your-backend-url:5000
```

## Testing Checklist

- [ ] Token generation works
- [ ] Microphone permissions granted
- [ ] Call initiates (connecting status)
- [ ] Call rings (ringing status)
- [ ] Call connects (connected status)
- [ ] Audio is clear on both sides
- [ ] Duration counter updates
- [ ] End call button works
- [ ] Cleanup on app close works
- [ ] Multiple calls can be made sequentially

